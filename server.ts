import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PAYSCROW_ALLOWED_HOSTS = new Set(['api.payscrow.net', 'payscrow.dev']);
const SAFE_REF_REGEX = /^[a-zA-Z0-9._-]{3,80}$/;

function getPayscrowConfig() {
  const apiKey = (process.env.PAYSCROW_BROKER_API_KEY || '').trim();
  const rawBase = (process.env.PAYSCROW_BASE_URL || 'https://api.payscrow.net').trim().replace(/\/+$/, '');
  let baseUrl = 'https://api.payscrow.net';
  try {
    const parsed = new URL(rawBase);
    if (parsed.protocol === 'https:' && PAYSCROW_ALLOWED_HOSTS.has(parsed.hostname)) {
      baseUrl = parsed.origin;
    }
  } catch {
    baseUrl = 'https://api.payscrow.net';
  }
  return { apiKey, baseUrl, configured: Boolean(apiKey) };
}

function getPaystackConfig() {
  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  const publicKey = (process.env.PAYSTACK_PUBLIC_KEY || '').trim();
  return { secretKey, publicKey, configured: Boolean(secretKey) };
}

function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function normalizeStatusText(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

async function createServer() {
  const app = express();
  app.set('trust proxy', true);

  // Paystack webhook MUST read exact raw body bytes before express.json() parses it
  app.post('/api/webhooks/paystack', express.raw({ type: 'application/json' }), (req: Request, res: Response) => {
    const { secretKey, configured } = getPaystackConfig();
    if (!configured) {
      res.status(503).json({ error: 'Paystack webhook secret is not configured.' });
      return;
    }

    const signatureHeader = req.headers['x-paystack-signature'];
    const signature = typeof signatureHeader === 'string' ? signatureHeader.trim() : '';
    if (!signature || !Buffer.isBuffer(req.body)) {
      res.status(401).json({ error: 'Missing webhook signature.' });
      return;
    }

    const computedHash = crypto
      .createHmac('sha512', secretKey)
      .update(req.body)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const hashBuf = Buffer.from(computedHash, 'utf8');
    if (sigBuf.length !== hashBuf.length || !crypto.timingSafeEqual(sigBuf, hashBuf)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    // Acknowledge immediately to Paystack
    res.status(200).json({ received: true });
  });

  app.use(express.json({ limit: '1mb' }));

  // Non-secret payment provider configuration status
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const payscrow = getPayscrowConfig();
    const paystack = getPaystackConfig();
    res.json({
      payscrow: {
        configured: payscrow.configured,
        baseUrl: payscrow.baseUrl,
        docsUrl: 'https://payscrow.net/Home/MarketPlaceApiDoc',
        websiteUrl: 'https://payscrow.net'
      },
      paystack: {
        configured: paystack.configured,
        publicKey: paystack.publicKey || null,
        websiteUrl: 'https://paystack.com'
      }
    });
  });

  // ---------------------------------------------------------------------------
  // PAYSCROW MARKETPLACE BROKER API v3 (Official endpoints only)
  // Docs: https://payscrow.net/Home/MarketPlaceApiDoc
  // ---------------------------------------------------------------------------

  // 1. Calculate escrow charges: GET /api/v3/marketplace/charges/calculate
  app.get('/api/payscrow/charges/calculate', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet. Add PAYSCROW_BROKER_API_KEY in Settings → Secrets to enable live PayScrow calculations.'
      });
      return;
    }

    const amount = Number(req.query.amount);
    const merchantChargePercentage = Math.min(100, Math.max(0, Number(req.query.merchantChargePercentage ?? 50)));
    const currencyCode = typeof req.query.currencyCode === 'string' && /^[A-Z]{3}$/.test(req.query.currencyCode)
      ? req.query.currencyCode
      : 'NGN';

    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'A positive numeric amount is required.' });
      return;
    }

    try {
      const url = new URL('/api/v3/marketplace/charges/calculate', baseUrl);
      url.searchParams.set('amount', String(amount));
      url.searchParams.set('merchantChargePercentage', String(merchantChargePercentage));
      url.searchParams.set('currencyCode', currencyCode);

      const upstream = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          BrokerApiKey: apiKey,
          Accept: 'application/json'
        }
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not reach PayScrow charge calculation endpoint.' });
    }
  });

  // 2. Get supported settlement banks: GET /api/v3/payments/banks/broker/supported-banks
  app.get('/api/payscrow/banks', async (_req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet.'
      });
      return;
    }

    try {
      const url = new URL('/api/v3/payments/banks/broker/supported-banks', baseUrl);
      const upstream = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          BrokerApiKey: apiKey,
          Accept: 'application/json'
        }
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not retrieve supported banks from PayScrow.' });
    }
  });

  // 3. Start Marketplace Escrow Transaction: POST /api/v3/marketplace/transactions/start
  app.post('/api/payscrow/transactions/start', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet. Set PAYSCROW_BROKER_API_KEY in Settings → Secrets to create live escrow transactions and payment links.'
      });
      return;
    }

    const body = req.body || {};
    const transactionReference = typeof body.transactionReference === 'string' ? body.transactionReference.trim() : '';
    if (!SAFE_REF_REGEX.test(transactionReference)) {
      res.status(400).json({ error: 'A valid transactionReference is required.' });
      return;
    }
    if (!isValidEmail(body.merchantEmailAddress) || !isValidEmail(body.customerEmailAddress)) {
      res.status(400).json({ error: 'Valid merchant and customer email addresses are required.' });
      return;
    }
    if (body.returnUrl && !isValidHttpUrl(body.returnUrl)) {
      res.status(400).json({ error: 'returnUrl must be a valid http(s) URL.' });
      return;
    }

    const currencyCode = typeof body.currencyCode === 'string' && /^[A-Z]{3}$/.test(body.currencyCode)
      ? body.currencyCode
      : 'NGN';
    const merchantChargePercentage = Math.min(100, Math.max(0, Number(body.merchantChargePercentage ?? 50)));

    const payload: Record<string, unknown> = {
      transactionReference,
      merchantName: String(body.merchantName || '').trim().slice(0, 120),
      merchantPhoneNo: String(body.merchantPhoneNo || '').trim().slice(0, 30),
      merchantEmailAddress: body.merchantEmailAddress.trim(),
      customerName: String(body.customerName || '').trim().slice(0, 120),
      customerEmailAddress: body.customerEmailAddress.trim(),
      customerPhoneNo: String(body.customerPhoneNo || '').trim().slice(0, 30),
      currencyCode,
      merchantChargePercentage,
      returnUrl: isValidHttpUrl(body.returnUrl) ? body.returnUrl.trim() : undefined
    };

    if (Array.isArray(body.items) && body.items.length > 0) {
      payload.items = body.items.map((item: any) => ({
        name: String(item?.name || 'Marketplace Item').trim().slice(0, 150),
        description: String(item?.description || '').trim().slice(0, 300),
        quantity: Math.max(1, Math.floor(Number(item?.quantity) || 1)),
        price: Math.max(0, Number(item?.price) || 0)
      }));
    }

    if (Array.isArray(body.settlementAccounts) && body.settlementAccounts.length > 0) {
      payload.settlementAccounts = body.settlementAccounts
        .filter((sa: any) => sa && typeof sa.bankCode === 'string' && typeof sa.accountNumber === 'string' && Number(sa.amount) > 0)
        .map((sa: any) => ({
          bankCode: sa.bankCode.trim(),
          accountNumber: sa.accountNumber.trim(),
          accountName: String(sa.accountName || '').trim().slice(0, 120),
          amount: Number(sa.amount)
        }));
    }

    try {
      const url = new URL('/api/v3/marketplace/transactions/start', baseUrl);
      const upstream = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          BrokerApiKey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not reach PayScrow transaction start endpoint.' });
    }
  });

  // 4. Get Transaction Status (PayScrow is the source of truth)
  // GET /api/v3/marketplace/transactions/{transactionNumber}/status
  app.get('/api/payscrow/transactions/:transactionNumber/status', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet.'
      });
      return;
    }

    const txNo = String(req.params.transactionNumber || '').trim();
    if (!SAFE_REF_REGEX.test(txNo)) {
      res.status(400).json({ error: 'Invalid transactionNumber format.' });
      return;
    }

    try {
      const url = new URL(`/api/v3/marketplace/transactions/${encodeURIComponent(txNo)}/status`, baseUrl);
      const upstream = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          BrokerApiKey: apiKey,
          Accept: 'application/json'
        }
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not verify transaction status with PayScrow.' });
    }
  });

  // 5. Submit Fulfilment / Delivery Evidence
  // POST /api/v3/marketplace/transactions/{transactionNumber}/fulfilment
  app.post('/api/payscrow/transactions/:transactionNumber/fulfilment', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet.'
      });
      return;
    }

    const txNo = String(req.params.transactionNumber || '').trim();
    if (!SAFE_REF_REGEX.test(txNo)) {
      res.status(400).json({ error: 'Invalid transactionNumber format.' });
      return;
    }

    const notes = String(req.body?.deliveryNote || req.body?.notes || '').trim().slice(0, 1000);
    const trackingNumber = String(req.body?.trackingNumber || '').trim().slice(0, 120);
    const evidenceUrl = req.body?.evidenceUrl;
    if (evidenceUrl && !isValidHttpUrl(evidenceUrl)) {
      res.status(400).json({ error: 'evidenceUrl must be a valid http(s) URL.' });
      return;
    }

    try {
      const url = new URL(`/api/v3/marketplace/transactions/${encodeURIComponent(txNo)}/fulfilment`, baseUrl);
      const upstream = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          BrokerApiKey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          notes,
          trackingNumber: trackingNumber || undefined,
          evidenceUrl: evidenceUrl ? String(evidenceUrl).trim() : undefined
        })
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not submit delivery evidence to PayScrow.' });
    }
  });

  // 6. Release Funds via Buyer's Escrow Code
  // POST /api/v3/escrow/escrowtransactions/applycode
  // Safety check: verify PayScrow status first; NEVER release disputed or unverified transactions
  app.post('/api/payscrow/transactions/apply-code', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet.'
      });
      return;
    }

    const transactionNumber = String(req.body?.transactionNumber || '').trim();
    const escrowCode = String(req.body?.escrowCode || '').trim();
    if (!SAFE_REF_REGEX.test(transactionNumber) || escrowCode.length < 4 || escrowCode.length > 32) {
      res.status(400).json({ error: 'Valid transactionNumber and buyer escrowCode are required.' });
      return;
    }

    try {
      // Pre-flight verification against PayScrow (source of truth)
      const statusUrl = new URL(`/api/v3/marketplace/transactions/${encodeURIComponent(transactionNumber)}/status`, baseUrl);
      const statusRes = await fetch(statusUrl.toString(), {
        method: 'GET',
        headers: { BrokerApiKey: apiKey, Accept: 'application/json' }
      });
      const statusJson: any = await statusRes.json().catch(() => ({}));
      if (!statusRes.ok) {
        res.status(statusRes.status).json({ error: 'Could not verify transaction with PayScrow before release.', details: statusJson });
        return;
      }

      const rawStatus = normalizeStatusText(statusJson?.data?.status || statusJson?.status || statusJson?.data?.transactionStatus);
      if (rawStatus.includes('disput') || rawStatus.includes('awaiting payment') || rawStatus.includes('unverified') || rawStatus.includes('cancel') || rawStatus.includes('refund')) {
        res.status(409).json({
          error: 'Release blocked: PayScrow reports this transaction is disputed, cancelled, refunded, or not yet verified as funded.'
        });
        return;
      }

      const applyUrl = new URL('/api/v3/escrow/escrowtransactions/applycode', baseUrl);
      const upstream = await fetch(applyUrl.toString(), {
        method: 'POST',
        headers: {
          BrokerApiKey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ transactionNumber, escrowCode })
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not execute escrow release with PayScrow.' });
    }
  });

  // 7. Broker Raise Dispute
  // POST /api/v3/marketplace/transactions/{transactionNumber}/broker/raise-dispute
  app.post('/api/payscrow/transactions/:transactionNumber/dispute', async (req: Request, res: Response) => {
    const { apiKey, baseUrl, configured } = getPayscrowConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'payscrow',
        error: 'PayScrow Broker API key is not configured on the server yet.'
      });
      return;
    }

    const txNo = String(req.params.transactionNumber || '').trim();
    if (!SAFE_REF_REGEX.test(txNo)) {
      res.status(400).json({ error: 'Invalid transactionNumber format.' });
      return;
    }

    const reason = String(req.body?.reason || '').trim().slice(0, 1000);
    if (reason.length < 5) {
      res.status(400).json({ error: 'Please provide a clear reason for opening a dispute.' });
      return;
    }

    try {
      const url = new URL(`/api/v3/marketplace/transactions/${encodeURIComponent(txNo)}/broker/raise-dispute`, baseUrl);
      const upstream = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          BrokerApiKey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ reason })
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not raise dispute with PayScrow.' });
    }
  });

  // ---------------------------------------------------------------------------
  // PAYSTACK DIRECT PAYMENTS API (https://paystack.com)
  // ---------------------------------------------------------------------------

  // Initialize transaction: POST /transaction/initialize
  app.post('/api/paystack/initialize', async (req: Request, res: Response) => {
    const { secretKey, configured } = getPaystackConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'paystack',
        error: 'Paystack secret key is not configured on the server yet. Add PAYSTACK_SECRET_KEY in Settings → Secrets to accept live Paystack payments.'
      });
      return;
    }

    const email = req.body?.email;
    const amountMajor = Number(req.body?.amount);
    const currency = typeof req.body?.currency === 'string' && /^[A-Z]{3}$/.test(req.body.currency)
      ? req.body.currency
      : 'NGN';
    const reference = typeof req.body?.reference === 'string' ? req.body.reference.trim() : '';
    const callbackUrl = req.body?.callbackUrl;
    const purpose = String(req.body?.purpose || 'direct_purchase').slice(0, 60);

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'A valid customer email is required.' });
      return;
    }
    if (!Number.isFinite(amountMajor) || amountMajor <= 0) {
      res.status(400).json({ error: 'A positive payment amount is required.' });
      return;
    }
    if (reference && !SAFE_REF_REGEX.test(reference)) {
      res.status(400).json({ error: 'Invalid payment reference format.' });
      return;
    }
    if (callbackUrl && !isValidHttpUrl(callbackUrl)) {
      res.status(400).json({ error: 'callbackUrl must be a valid http(s) URL.' });
      return;
    }

    const amountSubunit = Math.round(amountMajor * 100);
    const payload: Record<string, unknown> = {
      email: email.trim(),
      amount: amountSubunit,
      currency,
      metadata: {
        purpose,
        ...(req.body?.metadata && typeof req.body.metadata === 'object' ? req.body.metadata : {})
      }
    };
    if (reference) payload.reference = reference;
    if (isValidHttpUrl(callbackUrl)) payload.callback_url = callbackUrl.trim();

    try {
      const upstream = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not reach Paystack initialization endpoint.' });
    }
  });

  // Verify transaction: GET /transaction/verify/:reference
  app.get('/api/paystack/verify/:reference', async (req: Request, res: Response) => {
    const { secretKey, configured } = getPaystackConfig();
    if (!configured) {
      res.status(503).json({
        configured: false,
        provider: 'paystack',
        error: 'Paystack secret key is not configured on the server yet.'
      });
      return;
    }

    const reference = String(req.params.reference || '').trim();
    if (!SAFE_REF_REGEX.test(reference)) {
      res.status(400).json({ error: 'Invalid Paystack reference format.' });
      return;
    }

    try {
      const upstream = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          Accept: 'application/json'
        }
      });
      const data = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(data);
    } catch {
      res.status(502).json({ error: 'Could not verify transaction with Paystack.' });
    }
  });

  // Serve Vite dev middleware in development or built static assets in production
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlobalBizMart server running on port ${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
