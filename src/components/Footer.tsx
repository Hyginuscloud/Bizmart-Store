import { 
  ShieldCheck, 
  Users, 
  MessageSquare,
  Send, 
  Server, 
  Heart, 
  ExternalLink,
  Download,
  Sun,
  Moon
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sanitizeSocialUrl } from '../utils/socialUrls';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  onOpenSupportGroup: () => void;
  onOpenMessages?: () => void;
  onInstallApp?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  setActiveTab,
  onOpenSupportGroup,
  onOpenMessages,
  onInstallApp
}) => {
  const { settings, directMessages, isDarkMode, toggleTheme } = useMarketplace();
  const { isInstalled } = usePWAInstall();
  const unreadMessagesCount = directMessages.filter((m) => !m.isRead).length;

  const activeSocialLinks = [
    {
      id: 'facebook',
      label: 'Facebook',
      url: sanitizeSocialUrl(settings.socialLinks?.facebook),
      hoverClass: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
        </svg>
      )
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: sanitizeSocialUrl(settings.socialLinks?.instagram),
      hoverClass: 'hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.85 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
        </svg>
      )
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: sanitizeSocialUrl(settings.socialLinks?.linkedin),
      hoverClass: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68zm1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      )
    },
    {
      id: 'x',
      label: 'X',
      url: sanitizeSocialUrl(settings.socialLinks?.x),
      hoverClass: 'hover:bg-black hover:border-slate-400 hover:text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    }
  ].filter((item) => Boolean(item.url));

  return (
    <footer className="bg-[#071b49] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Feature Highlight Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-blue-900/60">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">PayScrow Escrow Guarantee</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Every eligible payment is locked safely in escrow until you inspect and accept your delivery.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <span className="font-extrabold text-base">0%</span>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">0% Launch Platform Commission</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Keep 100% of your earnings. No hidden charges for buyers, sellers, hosts, or service providers.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">Join Community Group</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Connect directly with fellow sellers, satellite installers, hosts, and drivers.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={onOpenSupportGroup}
                  className="inline-flex items-center gap-1.5 text-xs text-orange-400 hover:text-orange-300 font-semibold"
                >
                  Join Community Group <Send className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => (onOpenMessages ? onOpenMessages() : setActiveTab('dashboard'))}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white font-semibold"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Messages</span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[10px] font-bold leading-none">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Links Columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-12 border-b border-blue-900/60 text-xs">
          
          {/* Brand Info */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <img src="/icon.svg" alt="GlobalBizMart" className="w-7 h-7" />
              <span className="text-white font-extrabold text-lg">
                Global<span className="text-orange-500">Biz</span>Mart
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Shop Local, Sell Global. A modern international marketplace connecting buyers, independent sellers, skilled artisans, short-let hosts, real estate agents, and ride drivers.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              {!isInstalled && onInstallApp && (
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-extrabold shadow-lg transition w-full sm:w-auto"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Install App</span>
                </button>
              )}
              <a
                href={sanitizeSocialUrl(settings.telegramGroupLink) || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#229ED9]/20 hover:bg-[#229ED9]/30 text-[#229ED9] text-[11px] font-semibold flex items-center justify-center sm:justify-start gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Telegram Support</span>
              </a>
            </div>
            {activeSocialLinks.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Follow Us
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSocialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow GlobalBizMart on ${social.label}`}
                      title={social.label}
                      className={`w-8 h-8 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center justify-center transition ${social.hoverClass}`}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[10px] text-slate-400">
              Available for Android, iPhone, Tablet &amp; Windows.
            </p>
          </div>

          {/* Marketplace Categories */}
          <div>
            <h5 className="text-white font-bold text-sm mb-3">Marketplaces</h5>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => setActiveTab('products')} className="hover:text-white transition">Product Catalog</button></li>
              <li><button onClick={() => setActiveTab('services')} className="hover:text-white transition">Satellite TV & Repairs</button></li>
              <li><button onClick={() => setActiveTab('stays')} className="hover:text-white transition">Stays & Short-Lets</button></li>
              <li><button onClick={() => setActiveTab('stays')} className="hover:text-white transition">Yearly Accommodation</button></li>
              <li><button onClick={() => setActiveTab('stays')} className="hover:text-white transition">Shop Rentals</button></li>
              <li><button onClick={() => setActiveTab('real_estate')} className="hover:text-white transition">Real Estate & Lands</button></li>
              <li><button onClick={() => setActiveTab('rides')} className="hover:text-white transition">Book a Ride / Transit</button></li>
              <li><button onClick={() => setActiveTab('shops')} className="hover:text-white transition">Seller Storefronts</button></li>
            </ul>
          </div>

          {/* Get Involved */}
          <div>
            <h5 className="text-white font-bold text-sm mb-3">Opportunities</h5>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition">Become a Seller</button></li>
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition">Register as Service Provider</button></li>
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition">List Property / Short-Let</button></li>
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition">Register as Real Estate Agent</button></li>
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition">Register Vehicle / Ride Driver</button></li>
              <li>
                <button 
                  type="button"
                  onClick={onOpenSupportGroup} 
                  className="text-orange-400 hover:text-orange-300 font-bold transition flex items-center gap-1"
                >
                  Join Community Group <ExternalLink className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => (onOpenMessages ? onOpenMessages() : setActiveTab('dashboard'))} 
                  className="text-blue-300 hover:text-white font-semibold transition flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Direct Messages</span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-[10px] font-bold leading-none">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>
              </li>
            </ul>
          </div>

          {/* Trust & Escrow */}
          <div>
            <h5 className="text-white font-bold text-sm mb-3">Trust & Security</h5>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => setActiveTab('payscrow')} className="text-emerald-400 font-semibold hover:text-emerald-300 transition">PayScrow Broker Protection</button></li>
              <li><button onClick={() => setActiveTab('how_it_works')} className="hover:text-white transition">How Escrow Eliminates Fear</button></li>
              <li><button onClick={() => setActiveTab('how_it_works')} className="hover:text-white transition">Pay at Property Guidelines</button></li>
              <li><button onClick={() => setActiveTab('how_it_works')} className="hover:text-white transition">Buyer Protection Policy</button></li>
              <li><button onClick={() => setActiveTab('how_it_works')} className="hover:text-white transition">Zero-Commission Terms</button></li>
              <li><button onClick={() => setActiveTab('cpanel_deploy')} className="hover:text-white transition flex items-center gap-1"><Server className="w-3 h-3 text-cyan-400" /> cPanel Deployment Guide</button></li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h5 className="text-white font-bold text-sm mb-3">Company & Legal</h5>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => setActiveTab('about')} className="hover:text-white transition">About GlobalBizMart</button></li>
              <li><button onClick={() => setActiveTab('our_story')} className="hover:text-white transition">Our Story</button></li>
              <li><button onClick={() => setActiveTab('contact')} className="hover:text-white transition">Contact Us</button></li>
              <li><button onClick={() => setActiveTab('help')} className="hover:text-white transition">FAQs & Help Centre</button></li>
              <li><button onClick={() => setActiveTab('legal_terms')} className="hover:text-white transition">Terms & Conditions</button></li>
              <li><button onClick={() => setActiveTab('legal_privacy')} className="hover:text-white transition">Privacy & Cookie Policy</button></li>
              <li><button onClick={() => setActiveTab('legal_prohibited')} className="hover:text-white transition">Prohibited Products Policy</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Notice */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} GlobalBizMart (Bizmart Store). All rights reserved. Built for Nigeria, Africa and Global Commerce.</p>
          
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-300" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
            <span className="flex items-center gap-1 text-slate-400">
              Crafted with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Enterprise Quality
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
