import React from 'react';
import { ShieldCheck, Globe, Users, Heart, Sparkles, Store, Building2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 pb-20 text-slate-800 dark:text-slate-200">
      <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
          The GlobalBizMart Standard
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          About GlobalBizMart
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          A Global Marketplace in Your Neighbourhood. Built to empower independent commerce across Nigeria, Africa, and the global digital economy.
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm space-y-6 leading-relaxed">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Our Mission</h2>
          <p className="text-slate-600 dark:text-slate-300">
            GlobalBizMart was founded on a simple yet transformative principle: to break down barriers between local craftsmen, independent retailers, serviced apartment hosts, realtors, drivers, and consumers worldwide.
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Whether you are a satellite television technician in Owerri aligning digital dishes, an artisan tailoring bespoke senator suits in Aba, a superhost in Lekki managing luxury short-lets, or an everyday shopper looking for authentic electronics, GlobalBizMart provides a frictionless, transparent home.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
              0%
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Zero Commission Launch</h3>
            <p className="text-xs text-slate-500">We believe in empowering sellers, hosts, and artisans to keep 100% of their hard-earned revenues.</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">PayScrow Protection</h3>
            <p className="text-xs text-slate-500">Official broker escrow integration ensures money is only released when buyers inspect and verify goods.</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Unified Multi-Role</h3>
            <p className="text-xs text-slate-500">One single user account allows you to buy, sell products, offer services, list stays, and drive effortlessly.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
