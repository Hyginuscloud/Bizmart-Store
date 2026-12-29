import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Truck, 
  RotateCcw, 
  CheckCircle2, 
  ExternalLink,
  DollarSign
} from 'lucide-react';

import { useMarketplace } from '../context/MarketplaceContext';

interface PayScrowProtectionBannerProps {
  onLearnMore?: () => void;
}

export const PayScrowProtectionBanner: React.FC<PayScrowProtectionBannerProps> = ({ onLearnMore }) => {
  const { settings } = useMarketplace();

  return (
    <section className="my-10 bg-gradient-to-br from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-blue-800/50">
      {/* Background subtle geometric glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-orange-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl">
        {/* Title / Badge: Bold and Size 20 */}
        {(settings.websiteContent?.payScrowBadge ?? 'PayScrow Marketplace Broker API v3 Certified') && (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[20px] font-bold mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{settings.websiteContent?.payScrowBadge ?? 'PayScrow Marketplace Broker API v3 Certified'}</span>
          </div>
        )}

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          {settings.websiteContent?.payScrowTitle ?? 'How Our Escrow Account Eliminates Fear & Protects Both Buyer and Seller'}
        </h2>

        {/* Description: Roll 1 and Roll 2 */}
        <div className="text-slate-300 text-xs sm:text-sm mt-3 leading-relaxed max-w-3xl space-y-1">
          {(settings.websiteContent?.payScrowDescLine1 ?? "Online shopping shouldn't be a gamble. GlobalBizMart integrates official PayScrow Marketplace Escrow to make sure neither party loses money or goods.") && (
            <p className="block">
              {settings.websiteContent?.payScrowDescLine1 ?? "Online shopping shouldn't be a gamble. GlobalBizMart integrates official PayScrow Marketplace Escrow to make sure neither party loses money or goods."}
            </p>
          )}
          {(settings.websiteContent?.payScrowDescLine2 ?? 'Zero platform commission charged at launch.') && (
            <p className="block font-semibold text-emerald-300">
              {settings.websiteContent?.payScrowDescLine2 ?? 'Zero platform commission charged at launch.'}
            </p>
          )}
        </div>

        {/* 4 Pillars of Fearless Buying & Selling */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-sm mb-3">
              1
            </div>
            <h4 className="font-bold text-xs text-white">Payment Locked in Escrow</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-normal">
              Buyer pays securely. Funds do not go to the seller directly; they remain locked in a regulated escrow holding trust.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-sm mb-3">
              2
            </div>
            <h4 className="font-bold text-xs text-white">Seller Ships with Confidence</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-normal">
              The seller sees proof that full payment is 100% verified and guaranteed before releasing or delivering the goods.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm mb-3">
              3
            </div>
            <h4 className="font-bold text-xs text-white">Inspection Window</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-normal">
              Buyer receives, unboxes, and inspects the item. If it does not match description, instant dispute/refund is protected.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm mb-3">
              4
            </div>
            <h4 className="font-bold text-xs text-white">Guaranteed Payout</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-normal">
              Once buyer clicks 'Confirm Receipt', funds are automatically released to the seller's verified bank account.
            </p>
          </div>

        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          {onLearnMore && (
            <button
              onClick={onLearnMore}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md transition"
            >
              Read Full Escrow Policy
            </button>
          )}

          <a
            href="https://payscrow.net"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-medium"
          >
            Visit Official PayScrow Portal <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
