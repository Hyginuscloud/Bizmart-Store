import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const FloatingSupportWidget: React.FC = () => {
  const { settings } = useMarketplace();
  
  // Direct WhatsApp link to specified number +2349022711213
  const targetNumber = settings.supportWhatsAppNumber.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent('Hello GlobalBizMart support, I have an inquiry about the marketplace.')}`;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct Support Chat"
        title="Chat with GlobalBizMart Support"
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-green-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-white dark:border-slate-800"
      >
        {/* Subtle pulsating online aura */}
        <span className="absolute -inset-1 rounded-full bg-emerald-500 opacity-40 group-hover:opacity-60 animate-ping -z-10" />

        {/* WhatsApp Icon */}
        <MessageCircle className="w-7 h-7 fill-white/10 stroke-white" />

        {/* Floating tooltip on hover */}
        <span className="absolute right-16 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 shadow-md">
          Chat with Support
        </span>
      </a>
    </div>
  );
};
