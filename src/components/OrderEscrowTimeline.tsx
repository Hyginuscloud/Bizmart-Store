import React, { useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  Truck,
  KeyRound,
  CheckCircle2
} from 'lucide-react';
import { EscrowStatus, Order } from '../types/marketplace';
import {
  ESCROW_LINEAR_STEPS,
  applyPayScrowReleaseCode,
  getPayScrowStatus,
  raisePayScrowDispute,
  submitPayScrowFulfilment,
  verifyPaystackPayment
} from '../utils/paymentApi';
import { useMarketplace } from '../context/MarketplaceContext';

interface OrderEscrowTimelineProps {
  order: Order;
  viewerRole: 'buyer' | 'seller' | 'admin';
}

const BRANCH_STATUSES: EscrowStatus[] = ['Disputed', 'Refund Processing', 'Refunded', 'Cancelled'];

export const OrderEscrowTimeline: React.FC<OrderEscrowTimelineProps> = ({ order, viewerRole }) => {
  const { updateOrderRecord, addNotification } = useMarketplace();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showFulfilmentForm, setShowFulfilmentForm] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [trackingNo, setTrackingNo] = useState(order.deliveryTracking?.trackingNumber || '');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [showReleaseForm, setShowReleaseForm] = useState(false);
  const [escrowCode, setEscrowCode] = useState('');
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const isDisputed = order.escrowStatus === 'Disputed';
  const isPayScrow = order.paymentMethod === 'payscrow_escrow';
  const isPaystack =
    order.paymentMethod === 'paystack_direct' ||
    order.paymentMethod === 'paystack_card' ||
    order.paymentMethod === 'bank_transfer' ||
    order.paymentMethod === 'international_payment';

  const currentIdx = ESCROW_LINEAR_STEPS.indexOf(order.escrowStatus);
  const isBranch = BRANCH_STATUSES.includes(order.escrowStatus);

  const canRelease =
    !isDisputed &&
    !['Awaiting Payment', 'Payment Processing', 'Cancelled', 'Refunded', 'Refund Processing', 'Seller Paid'].includes(
      order.escrowStatus
    );

  const handleVerifyStatus = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      if (isPayScrow && order.payscrowTransactionNumber) {
        const res = await getPayScrowStatus(order.payscrowTransactionNumber);
        if (!res.ok) {
          setFeedback({ type: 'err', text: res.error || 'Could not verify status with PayScrow.' });
        } else {
          updateOrderRecord(order.id, {
            escrowStatus: res.escrowStatus || order.escrowStatus,
            paymentProviderStatus: res.rawStatus,
            paymentVerifiedAt: new Date().toLocaleString()
          });
          setFeedback({
            type: 'ok',
            text: `Synced with PayScrow: ${res.escrowStatus} (upstream: ${res.rawStatus}).`
          });
        }
      } else if (isPaystack && order.paystackReference) {
        const res = await verifyPaystackPayment(order.paystackReference);
        if (!res.ok) {
          setFeedback({ type: 'err', text: res.error || 'Could not verify payment with Paystack.' });
        } else {
          updateOrderRecord(order.id, {
            escrowStatus: res.paid ? 'Payment Secured in Escrow' : 'Payment Processing',
            paymentProviderStatus: res.providerStatus,
            paymentVerifiedAt: new Date().toLocaleString()
          });
          setFeedback({
            type: 'ok',
            text: res.paid
              ? 'Paystack verified payment successfully.'
              : `Paystack status: ${res.providerStatus || 'pending'}.`
          });
        }
      } else {
        setFeedback({
          type: 'err',
          text: 'No live provider transaction reference attached yet. Configure PAYSCROW_BROKER_API_KEY or PAYSTACK_SECRET_KEY in Settings → Secrets.'
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitFulfilment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryNotes.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      if (order.payscrowTransactionNumber) {
        const res = await submitPayScrowFulfilment(order.payscrowTransactionNumber, {
          deliveryNote: deliveryNotes.trim(),
          trackingNumber: trackingNo.trim() || undefined,
          evidenceUrl: evidenceUrl.trim() || undefined
        });
        if (!res.ok) {
          setFeedback({ type: 'err', text: res.error || 'Failed to submit delivery evidence to PayScrow.' });
          return;
        }
      }
      updateOrderRecord(order.id, {
        escrowStatus: 'Awaiting Buyer Confirmation',
        deliveryEvidence: {
          notes: deliveryNotes.trim(),
          trackingNumber: trackingNo.trim() || undefined,
          evidenceUrl: evidenceUrl.trim() || undefined,
          submittedAt: new Date().toLocaleString()
        }
      });
      addNotification({
        userId: order.buyerId,
        title: `Order ${order.orderNumber} Delivery Evidence Submitted`,
        message: 'Please inspect your delivery and confirm receipt to authorize escrow release.',
        type: 'order'
      });
      setShowFulfilmentForm(false);
      setFeedback({ type: 'ok', text: 'Delivery evidence recorded. Awaiting buyer confirmation.' });
    } finally {
      setBusy(false);
    }
  };

  const handleRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canRelease) {
      setFeedback({ type: 'err', text: 'Disputed, cancelled, refunded, or unverified orders cannot be released.' });
      return;
    }
    if (!order.payscrowTransactionNumber) {
      setFeedback({
        type: 'err',
        text: 'A live PayScrow transaction number is required before releasing funds. PayScrow remains the source of truth.'
      });
      return;
    }
    if (escrowCode.trim().length < 4) {
      setFeedback({ type: 'err', text: 'Enter the buyer escrow release code issued by PayScrow.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await applyPayScrowReleaseCode(order.payscrowTransactionNumber, escrowCode.trim());
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'PayScrow rejected the release code.' });
        return;
      }
      updateOrderRecord(order.id, {
        escrowStatus: 'Release Authorized',
        paymentVerifiedAt: new Date().toLocaleString()
      });
      setShowReleaseForm(false);
      setEscrowCode('');
      setFeedback({ type: 'ok', text: 'Escrow release authorized with PayScrow.' });
    } finally {
      setBusy(false);
    }
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disputeReason.trim().length < 5) return;
    setBusy(true);
    setFeedback(null);
    try {
      if (order.payscrowTransactionNumber) {
        const res = await raisePayScrowDispute(order.payscrowTransactionNumber, disputeReason.trim());
        if (!res.ok) {
          setFeedback({ type: 'err', text: res.error || 'Could not raise dispute with PayScrow.' });
          return;
        }
      }
      updateOrderRecord(order.id, {
        escrowStatus: 'Disputed',
        disputeReason: disputeReason.trim()
      });
      setShowDisputeForm(false);
      setFeedback({ type: 'ok', text: 'Order marked Disputed. Escrow release is now locked until resolved.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-3 text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Status:</span>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              isBranch
                ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                : order.escrowStatus === 'Seller Paid'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
            }`}
          >
            {order.escrowStatus}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {order.payscrowPaymentLink && (
            <a
              href={order.payscrowPaymentLink}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] inline-flex items-center gap-1"
            >
              PayScrow Link <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {order.paystackAuthorizationUrl && (
            <a
              href={order.paystackAuthorizationUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[10px] inline-flex items-center gap-1"
            >
              Paystack Link <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={handleVerifyStatus}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-[10px] inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-3 h-3 ${busy ? 'animate-spin' : ''}`} /> Verify with Provider
          </button>
        </div>
      </div>

      {/* Linear 9-step Escrow Progress */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {ESCROW_LINEAR_STEPS.map((st, idx) => {
          const done = !isBranch && currentIdx >= idx;
          const active = !isBranch && currentIdx === idx;
          return (
            <div
              key={st}
              className={`px-2 py-1 rounded-lg text-[9px] font-bold whitespace-nowrap border ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : done
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              {idx + 1}. {st}
            </div>
          );
        })}
      </div>

      {order.paymentVerifiedAt && (
        <p className="text-[10px] text-slate-500">
          Last verified with provider: <strong>{order.paymentVerifiedAt}</strong>
          {order.paymentProviderStatus ? ` (${order.paymentProviderStatus})` : ''}
        </p>
      )}

      {order.deliveryEvidence && (
        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] space-y-0.5">
          <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Delivery Evidence ({order.deliveryEvidence.submittedAt})
          </p>
          <p className="text-slate-600 dark:text-slate-300">{order.deliveryEvidence.notes}</p>
          {order.deliveryEvidence.trackingNumber && <p className="text-slate-500">Tracking: {order.deliveryEvidence.trackingNumber}</p>}
        </div>
      )}

      {isDisputed && (
        <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-[10px] font-semibold flex items-start gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>Release Locked: This transaction is Disputed. {order.disputeReason || ''}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {(viewerRole === 'seller' || viewerRole === 'admin') && !isBranch && order.escrowStatus !== 'Seller Paid' && (
          <button
            type="button"
            onClick={() => setShowFulfilmentForm((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 text-white font-bold text-[10px] inline-flex items-center gap-1"
          >
            <Truck className="w-3 h-3" /> Submit Delivery Evidence
          </button>
        )}

        {(viewerRole === 'buyer' || viewerRole === 'admin') && isPayScrow && canRelease && (
          <button
            type="button"
            onClick={() => setShowReleaseForm((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] inline-flex items-center gap-1"
          >
            <KeyRound className="w-3 h-3" /> Confirm Receipt &amp; Release Code
          </button>
        )}

        {isPayScrow && !isBranch && order.escrowStatus !== 'Seller Paid' && (
          <button
            type="button"
            onClick={() => setShowDisputeForm((v) => !v)}
            className="px-2.5 py-1 rounded-lg border border-red-300 text-red-600 font-bold text-[10px] inline-flex items-center gap-1"
          >
            <AlertTriangle className="w-3 h-3" /> Raise Dispute
          </button>
        )}
      </div>

      {/* Fulfilment Form */}
      {showFulfilmentForm && (
        <form onSubmit={handleSubmitFulfilment} className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <textarea
            rows={2}
            required
            value={deliveryNotes}
            onChange={(e) => setDeliveryNotes(e.target.value)}
            placeholder="Describe dispatch details, courier, and delivery confirmation..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={trackingNo}
              onChange={(e) => setTrackingNo(e.target.value)}
              placeholder="Waybill / Tracking Number"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            />
            <input
              type="url"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="Evidence link (https://...)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <button type="submit" disabled={busy} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[10px]">
            Send Fulfilment Evidence
          </button>
        </form>
      )}

      {/* Release Code Form */}
      {showReleaseForm && (
        <form onSubmit={handleRelease} className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <input
            type="text"
            required
            value={escrowCode}
            onChange={(e) => setEscrowCode(e.target.value)}
            placeholder="Buyer PayScrow Release Code"
            className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
          />
          <button type="submit" disabled={busy} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[10px]">
            Authorize Release
          </button>
        </form>
      )}

      {/* Dispute Form */}
      {showDisputeForm && (
        <form onSubmit={handleRaiseDispute} className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <textarea
            rows={2}
            required
            minLength={5}
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Explain why you are opening a PayScrow dispute..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-red-300 dark:border-red-700 bg-white dark:bg-slate-900"
          />
          <button type="submit" disabled={busy} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold text-[10px]">
            Lock Funds &amp; Raise Dispute
          </button>
        </form>
      )}

      {feedback && (
        <p className={`text-[10px] font-semibold ${feedback.type === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
          {feedback.text}
        </p>
      )}
    </div>
  );
};
