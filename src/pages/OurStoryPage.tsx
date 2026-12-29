import React from 'react';
import { 
  ShieldCheck, 
  Store, 
  Globe, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Heart,
  ArrowRight
} from 'lucide-react';

import { useMarketplace } from '../context/MarketplaceContext';
import { InstallAppSection } from '../components/InstallAppSection';

interface OurStoryPageProps {
  setActiveTab?: (tab: string) => void;
}

export const OurStoryPage: React.FC<OurStoryPageProps> = ({ setActiveTab }) => {
  const { settings } = useMarketplace();

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 pb-20 text-slate-800 dark:text-slate-200">
      
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#0b1f4c] rounded-3xl p-8 sm:p-14 text-white shadow-xl text-center space-y-5 relative overflow-hidden">
        {/* Badge: Bold and Size 20 */}
        {(settings.websiteContent?.ourStoryBadge ?? 'Our Story · Built for Real Market People') && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-orange-500/20 text-orange-300 border border-orange-400/30 text-[20px] font-bold">
            <span>{settings.websiteContent?.ourStoryBadge ?? 'Our Story · Built for Real Market People'}</span>
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-snug">
          {settings.websiteContent?.ourStoryTitle ?? 'Every Honest Business Deserves a Global Customer Base—Without Fear of Scam.'}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
          From neighbourhood trading alleys to an international multi-vendor ecosystem.
        </p>
      </div>

      {/* Main Narrative Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-12 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        
        {/* Professionally Arranged Story Narrative */}
        <div className="space-y-6">
          <div className="p-6 sm:p-7 rounded-2xl bg-orange-50/80 dark:bg-orange-950/30 border-l-4 border-orange-500 border-y border-r border-y-orange-200 border-r-orange-200 dark:border-y-orange-800/60 dark:border-r-orange-800/60 text-slate-900 dark:text-slate-100 leading-relaxed text-sm sm:text-base space-y-3">
            {(settings.websiteContent?.ourStoryPara1Line1 ?? 'For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:') && (
              <p className="font-medium">
                {settings.websiteContent?.ourStoryPara1Line1 ?? 'For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:'}
              </p>
            )}
            {(settings.websiteContent?.ourStoryPara1Line2 ?? 'trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.') && (
              <p className="font-bold text-orange-600 dark:text-orange-400">
                {settings.websiteContent?.ourStoryPara1Line2 ?? 'trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.'}
              </p>
            )}
          </div>

          <div className="space-y-3.5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed px-1 sm:px-2">
            {(settings.websiteContent?.ourStoryPara2Line1 ?? 'GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.') && (
              <p className="font-semibold text-slate-900 dark:text-white">
                {settings.websiteContent?.ourStoryPara2Line1 ?? 'GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.'}
              </p>
            )}
            {(settings.websiteContent?.ourStoryPara2Line2 ?? 'With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,') && (
              <p>
                {settings.websiteContent?.ourStoryPara2Line2 ?? 'With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,'}
              </p>
            )}
            {(settings.websiteContent?.ourStoryPara2Line3 ?? 'offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.') && (
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                {settings.websiteContent?.ourStoryPara2Line3 ?? 'offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.'}
              </p>
            )}
          </div>
        </div>

        {/* 3 Pillars of Real Market Empowerment */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Real Traders First</h4>
            <p className="text-xs text-slate-500">
              Designed for actual physical market sellers, boutique owners, and technicians with simple video and photo uploads.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Fearless Escrow</h4>
            <p className="text-xs text-slate-500">
              PayScrow Broker API locks funds securely until buyers physically verify their orders, eliminating scam fears completely.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">One Unified Account</h4>
            <p className="text-xs text-slate-500">
              No compartmentalized account types. Buy, sell, provide services, lease apartments, and book rides with one profile.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Bridging the Local and the Global
          </h3>
          <p>
            A cake baker in Owerri can accept custom orders from family members residing in London or New York. A certified satellite dish technician in Lagos can find nearby homeowners needing immediate signal troubleshooting. A property owner can list short-lets or annual tenancies with the confidence of Pay at Property or PayScrow escrow settlement.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Strict 0% Platform Commission at Launch
          </h3>
          <p>
            Unlike legacy platforms that penalize hardworking vendors with aggressive cuts, mandatory stored balances, and hidden deductions, GlobalBizMart launched with a strict 0% platform commission policy—ensuring vendors take home 100% of their earnings.
          </p>
        </div>

        {setActiveTab && (
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 items-center justify-between">
            <span className="text-xs text-slate-500">
              Ready to explore authentic neighbourhood listings?
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('products')}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition"
              >
                Browse Products
              </button>
              <button
                onClick={() => setActiveTab('payscrow')}
                className="px-4 py-2 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition"
              >
                Learn About PayScrow Escrow
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Install Bizmart Store App Section (After Our Story) */}
      <InstallAppSection
        onBackToWebsite={() => {
          if (setActiveTab) setActiveTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

    </div>
  );
};
