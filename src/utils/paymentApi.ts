import { EscrowStatus } from '../types/marketplace';

export interface PaymentProviderConfig {
  payscrow: {
    configured: boolean;
    baseUrl: string;
    docsUrl: string;
    websiteUrl: string;
  };
  paystack: {
    configured: boolean;
    publicKey: string | null;
    websiteUrl: string;
  };
}

export const ALL_ESCROW_STATUSES: EscrowStatus[] = [
  'Awaiting Payment',
  'Payment Processing',
  'Payment Secured in Escrow',
  'Seller Processing',
  'Shipped',
  'Delivered',
  'Awaiting Buyer Confirmation',
  'Release Authorized',
  'Seller Paid',
  'Disputed',
  'Refund Processing',
  'Refunded',
  'Cancelled'
];

export const ESCROW_LINEAR_STEPS: EscrowStatus[] = [
  'Awaiting Payment',
  'Payment Processing',
  'Payment Secured in Escrow',
  'Seller Processing',
  'Shipped',
  'Delivered',
  'Awaiting Buyer Confirmation',
  'Release Authorized',
  'Seller Paid'
];

/**
 * Maps an upstream PayScrow status string to our canonical 13-status lifecycle.
 * PayScrow always remains the single source of truth for escrow status and settlement.
 */
export function mapPayScrowStatus(rawStatus: string): EscrowStatus {
  const s = (rawStatus || '').trim().toLowerCase();
  if (s.includes('cancel')) return 'Cancelled';
  if (s.includes('refunded')) return 'Refunded';
  if (s.includes('refund')) return 'Refund Processing';
  if (s.includes('disput')) return 'Disputed';
  if (s.includes('paid') && s.includes('seller')) return 'Seller Paid';
  if (s.includes('settled') || s.includes('completed') || s.includes('released')) return 'Seller Paid';
  if (s.includes('release authorized') || s.includes('authorized')) return 'Release Authorized';
  if (s.includes('awaiting') && s.includes('confirm')) return 'Awaiting Buyer Confirmation';
  if (s.includes('delivered')) return 'Delivered';
  if (s.includes('shipped') || s.includes('in transit')) return 'Shipped';
  if (s.includes('processing order') || s.includes('seller processing') || s.includes('fulfil')) return 'Seller Processing';
  if (s.includes('secured') || s.includes('funded') || s.includes('in escrow') || s.includes('paid')) return 'Payment Secured in Escrow';
  if (s.includes('payment processing') || s.includes('pending verification')) return 'Payment Processing';
  return 'Awaiting Payment';
}

export async function fetchPaymentConfig(): Promise<PaymentProviderConfig> {
  const res = await fetch('/api/payments/config');
  if (!res.ok) {
    throw new Error('Unable to load payment gateway status.');
  }
  return res.json();
}

export interface PayScrowStartPayload {
  transactionReference: string;
  merchantName: string;
  merchantPhoneNo: string;
  merchantEmailAddress: string;
  customerName: string;
  customerEmailAddress: string;
  customerPhoneNo: string;
  currencyCode?: string;
  merchantChargePercentage?: number;
  returnUrl?: string;
  items?: { name: string; description?: string; quantity: number; price: number }[];
  settlementAccounts?: { bankCode: string; accountNumber: string; accountName: string; amount: number }[];
}

export async function startPayScrowTransaction(payload: PayScrowStartPayload): Promise<{
  ok: boolean;
  configured?: boolean;
  status: number;
  transactionNumber?: string;
  paymentLink?: string;
  error?: string;
  raw?: any;
}> {
  const res = await fetch('/api/payscrow/transactions/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      configured: data?.configured,
      status: res.status,
      error: data?.error || data?.message || 'Unable to start PayScrow transaction.',
      raw: data
    };
  }
  const txNo = data?.data?.transactionNumber || data?.transactionNumber || data?.data?.id || '';
  const paymentLink = data?.data?.paymentLink || data?.paymentLink || data?.data?.checkoutUrl || '';
  return { ok: true, configured: true, status: res.status, transactionNumber: txNo, paymentLink, raw: data };
}

export async function getPayScrowStatus(transactionNumber: string): Promise<{
  ok: boolean;
  escrowStatus?: EscrowStatus;
  rawStatus?: string;
  error?: string;
  raw?: any;
}> {
  const res = await fetch(`/api/payscrow/transactions/${encodeURIComponent(transactionNumber)}/status`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error || data?.message || 'Unable to verify PayScrow status.', raw: data };
  }
  const rawStatus = data?.data?.status || data?.status || data?.data?.transactionStatus || 'Awaiting Payment';
  return {
    ok: true,
    rawStatus,
    escrowStatus: mapPayScrowStatus(rawStatus),
    raw: data
  };
}

export async function submitPayScrowFulfilment(
  transactionNumber: string,
  payload: { deliveryNote: string; trackingNumber?: string; evidenceUrl?: string }
): Promise<{ ok: boolean; error?: string; raw?: any }> {
  const res = await fetch(`/api/payscrow/transactions/${encodeURIComponent(transactionNumber)}/fulfilment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error || data?.message || 'Unable to submit delivery evidence.', raw: data };
  }
  return { ok: true, raw: data };
}

export async function applyPayScrowReleaseCode(
  transactionNumber: string,
  escrowCode: string
): Promise<{ ok: boolean; error?: string; raw?: any }> {
  const res = await fetch('/api/payscrow/transactions/apply-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactionNumber, escrowCode })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error || data?.message || 'Unable to release escrow funds.', raw: data };
  }
  return { ok: true, raw: data };
}

export async function raisePayScrowDispute(
  transactionNumber: string,
  reason: string
): Promise<{ ok: boolean; error?: string; raw?: any }> {
  const res = await fetch(`/api/payscrow/transactions/${encodeURIComponent(transactionNumber)}/dispute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error || data?.message || 'Unable to raise PayScrow dispute.', raw: data };
  }
  return { ok: true, raw: data };
}

export async function initializePaystackPayment(payload: {
  email: string;
  amount: number;
  currency?: string;
  reference?: string;
  callbackUrl?: string;
  purpose?: string;
  metadata?: Record<string, unknown>;
}): Promise<{
  ok: boolean;
  configured?: boolean;
  authorizationUrl?: string;
  accessCode?: string;
  reference?: string;
  error?: string;
  raw?: any;
}> {
  const res = await fetch('/api/paystack/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.status === false) {
    return {
      ok: false,
      configured: data?.configured,
      error: data?.error || data?.message || 'Unable to initialize Paystack payment.',
      raw: data
    };
  }
  return {
    ok: true,
    configured: true,
    authorizationUrl: data?.data?.authorization_url,
    accessCode: data?.data?.access_code,
    reference: data?.data?.reference,
    raw: data
  };
}

export async function verifyPaystackPayment(reference: string): Promise<{
  ok: boolean;
  paid?: boolean;
  providerStatus?: string;
  amountMajor?: number;
  error?: string;
  raw?: any;
}> {
  const res = await fetch(`/api/paystack/verify/${encodeURIComponent(reference)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.status === false) {
    return { ok: false, error: data?.error || data?.message || 'Unable to verify Paystack transaction.', raw: data };
  }
  const st = String(data?.data?.status || '').toLowerCase();
  return {
    ok: true,
    paid: st === 'success',
    providerStatus: st,
    amountMajor: typeof data?.data?.amount === 'number' ? data.data.amount / 100 : undefined,
    raw: data
  };
}
