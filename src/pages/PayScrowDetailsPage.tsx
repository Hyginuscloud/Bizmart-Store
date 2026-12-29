import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  DollarSign, 
  ExternalLink,
  RotateCcw
} from 'lucide-react';

export const PayScrowDetailsPage: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 pb-20 text-slate-800 dark:text-slate-200">
      
      {/* Hero */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[20px] font-bold">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>PayScrow Marketplace Broker API v3 Certified</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          How Our Escrow Account Eliminates Fear &amp; Protects Both Buyer and Seller
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
          The number one obstacle to African and international e-commerce is lack of trust. PayScrow and GlobalBizMart solve this with a mathematically bulletproof escrow holding mechanism.
        </p>
      </div>

      {/* The 5-Step Escrow Pipeline */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          The 5-Step Fearless Commerce Pipeline
        </h2>

        <div className="space-y-6">
          
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white font-extrabold flex items-center justify-center shrink-0 shadow">
              1
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Buyer Authorizes Payment</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                When you click 'Buy' or reserve a service, you pay using your debit card, credit card, or bank transfer through PayScrow's secure gateway. Your funds are deposited into an independent, regulated escrow trust account—<strong>NOT</strong> the seller's personal account.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow">
              2
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Seller Receives Real-Time Verification</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                The seller receives an immediate notification and dashboard status: <strong>'Payment Secured in Escrow'</strong>. The seller knows with 100% certainty that the money is already in the bank before packaging the goods or dispatching the driver.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow">
              3
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Order Shipped &amp; Dispatched</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                The seller uploads delivery evidence or dispatch tracking. The buyer can track parcel movements directly from their personal GlobalBizMart user dashboard.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow">
              4
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Physical Inspection Window</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                The buyer receives the parcel and has an inspection window to verify that the product or service matches its listing description, specifications, and quality. If an item is counterfeit, damaged, or incorrect, the buyer can pause settlement with one click.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow">
              5
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Instant Release &amp; Settlement</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Upon the buyer clicking 'Confirm Receipt', PayScrow automatically releases full proceeds to the seller's registered bank account. Because GlobalBizMart operates with <strong>0% Platform Commission at launch</strong>, the seller receives 100% of their stated listing price!
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Comparison Table: Traditional vs GlobalBizMart PayScrow */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Why Traditional Marketplaces Fail vs GlobalBizMart
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <th className="py-2.5 font-bold">Scenario</th>
                <th className="py-2.5 font-bold text-red-500">Social Media / Traditional Sites</th>
                <th className="py-2.5 font-bold text-emerald-600 dark:text-emerald-400">GlobalBizMart + PayScrow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-2.5 font-semibold">Payment in Advance</td>
                <td className="py-2.5 text-red-500">High risk of seller blocking you and not sending item.</td>
                <td className="py-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">Money safe in Escrow. Seller never sees cash until you approve.</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold">Cash on Delivery</td>
                <td className="py-2.5 text-red-500">Sellers risk dispatch costs when fake buyers refuse orders.</td>
                <td className="py-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">Buyer has already committed verified funds into escrow.</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold">Defective Product</td>
                <td className="py-2.5 text-red-500">Near impossible to recover funds.</td>
                <td className="py-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">Dispute hold active; full refund guaranteed upon return.</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold">Platform Fee</td>
                <td className="py-2.5 text-slate-500">Often 8% to 15% hidden marketplace cuts.</td>
                <td className="py-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">0% Platform Commission at launch!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center pt-4">
        <button
          onClick={() => setActiveTab('products')}
          className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition"
        >
          Start Shopping with PayScrow Escrow Guarantee
        </button>
      </div>

    </div>
  );
};
