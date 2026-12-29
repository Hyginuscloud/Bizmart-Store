import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  X, 
  User as UserIcon, 
  ShieldCheck, 
  Car, 
  Home, 
  Wrench, 
  Store, 
  Building2, 
  Download,
  BookOpen,
  Lock,
  ArrowLeft,
  Globe
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenRegister?: () => void;
  onOpenInstallApp?: () => void;
  onOpenAdmin?: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenCart,
  onOpenAuth,
  onOpenRegister,
  onOpenInstallApp,
  onOpenAdmin,
  searchQuery,
  setSearchQuery
}) => {
  const { currentUser, cart, settings, isAdminAuthenticated } = useMarketplace();
  const { isInstallable, isInstalled, install, isIOS } = usePWAInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);

  const ownerEmail = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
  const isOwnerUser =
    isAdminAuthenticated ||
    (!!currentUser?.email && currentUser.email.trim().toLowerCase() === ownerEmail);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const rawTicker = settings.websiteContent?.tickerNoticeText ?? 'Update: 0% Platform Commission at Launch · 100% Protected by PayScrow Escrow · Shop Local, Sell Global';
  const tickerText = rawTicker.trim()
    ? (rawTicker.trim().toLowerCase().startsWith('update:') ? rawTicker.trim() : `Update: ${rawTicker.trim()}`)
    : '';
  const isTickerVisible = settings.websiteContent?.isTickerVisible ?? true;

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Products' },
    { id: 'services', label: 'Services' },
    { id: 'stays', label: 'Stays & Rentals' },
    { id: 'real_estate', label: 'Real Estate' },
    { id: 'rides', label: 'Book a Ride' },
    { id: 'shops', label: 'Shops' },
    { id: 'payscrow', label: 'Escrow Protection' },
    { id: 'our_story', label: 'Our Story' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Top Notice Bar - Slow Continuous Horizontal Marquee */}
      {isTickerVisible && tickerText && (
        <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] text-white text-xs h-8 overflow-hidden relative flex items-center font-medium">
          <div className="flex-1 overflow-hidden">
            <div className="animate-ticker-horizontal flex items-center cursor-pointer" title="Hover to pause · Continuous Live Update">
              <span className="inline-flex items-center gap-2 px-8 text-[11px] sm:text-xs font-semibold tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-orange-300" />
                <span>{tickerText}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-8 text-[11px] sm:text-xs font-semibold tracking-wide" aria-hidden="true">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-orange-300" />
                <span>{tickerText}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-8 text-[11px] sm:text-xs font-semibold tracking-wide" aria-hidden="true">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-orange-300" />
                <span>{tickerText}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-8 text-[11px] sm:text-xs font-semibold tracking-wide" aria-hidden="true">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-orange-300" />
                <span>{tickerText}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Installed App Navigation Helper Bar (Always shows Back to Website & Admin access in standalone mode) */}
      {isInstalled && (
        <div className="bg-slate-900 text-white border-b border-slate-800 px-4 py-1.5 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center gap-1.5 font-bold text-orange-400 hover:text-orange-300 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Website Home</span>
              </button>
              <a
                href={typeof window !== 'undefined' ? window.location.origin : '/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Open in Browser</span>
              </a>
            </div>
            {isOwnerUser && (
              <button
                type="button"
                onClick={() => (onOpenAdmin ? onOpenAdmin() : setActiveTab('admin'))}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-orange-500/20 hover:bg-orange-500/30 border border-orange-400/40 text-orange-300 font-bold transition"
              >
                <Lock className="w-3 h-3" />
                <span>Admin Dashboard</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#071b49] via-[#7c3aed] to-[#f97316] p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-[#071b49] rounded-[10px] flex items-center justify-center">
                <img src="/icon.svg" alt="GlobalBizMart Logo" className="w-8 h-8" />
              </div>
            </div>
            <div>
              <div className="flex items-center font-extrabold text-2xl tracking-tight leading-none">
                <span className="text-[#071b49] dark:text-blue-400">Global</span>
                <span className="text-[#f97316]">Biz</span>
                <span className="text-[#7c3aed] dark:text-purple-400">Mart</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 tracking-wider uppercase font-semibold mt-0.5">
                Bizmart Store
              </p>
            </div>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden lg:flex items-center flex-1 max-w-xs 2xl:max-w-md relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, satellite technicians, short-lets, lands, rides..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-transparent focus:border-orange-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`py-2 transition-colors relative whitespace-nowrap ${
                  activeTab === link.id
                    ? 'text-orange-600 dark:text-orange-400 font-bold'
                    : 'hover:text-blue-900 dark:hover:text-blue-300'
                }`}
              >
                {link.label}
                {activeTab === link.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full" />
                )}
              </button>
            ))}

            {/* Icon-only Shopping Cart with hover label */}
            <button
              type="button"
              onClick={onOpenCart}
              title="Shopping Cart"
              aria-label="Shopping Cart"
              className="group py-2 px-1.5 inline-flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#071b49] text-white rounded-full text-[9px] flex items-center justify-center font-bold leading-none">
                  {cartCount}
                </span>
              )}
              <span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-lg z-50">
                Shopping Cart
              </span>
            </button>

            {/* Create Account (or signed-in profile) after Our Story */}
            {currentUser ? (
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0 whitespace-nowrap"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-full object-cover border border-purple-500"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[80px] truncate">
                  {currentUser.name.split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (onOpenRegister ? onOpenRegister() : onOpenAuth())}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition shadow-sm whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            )}
          </nav>

          {/* Action Icons & Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* PWA Install Button */}
            {!isInstalled && (
              <button
                onClick={() => (onOpenInstallApp ? onOpenInstallApp() : isInstallable ? install() : setShowIOSHint(true))}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm hover:from-orange-600 hover:to-amber-600 transition"
                title="Install Bizmart Store app"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isIOS ? 'iOS App' : 'Install App'}</span>
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition relative"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              {!mobileMenuOpen && cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#071b49] text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Compact Tablet / Narrow Window Navigation Strip so no features are ever hidden */}
        <div className="hidden md:flex xl:hidden flex-wrap items-center gap-x-4 gap-y-2 pb-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border-t border-slate-100 dark:border-slate-800 pt-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`whitespace-nowrap transition-colors ${
                activeTab === link.id
                  ? 'text-orange-600 dark:text-orange-400 font-bold'
                  : 'hover:text-blue-900 dark:hover:text-blue-300'
              }`}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenCart}
            title="Shopping Cart"
            aria-label="Shopping Cart"
            className="group relative p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[#071b49] text-white rounded-full text-[9px] flex items-center justify-center font-bold leading-none">
                {cartCount}
              </span>
            )}
            <span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-50">
              Shopping Cart
            </span>
          </button>
          {currentUser ? (
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0 whitespace-nowrap"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-5 h-5 rounded-full object-cover border border-purple-500"
              />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (onOpenRegister ? onOpenRegister() : onOpenAuth())}
              className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition shrink-0"
            >
              <UserIcon className="w-3 h-3" />
              <span>Create Account</span>
            </button>
          )}
        </div>

        {/* Mobile Search Bar */}
        <div className="lg:hidden pb-3">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, services, stays, real estate, rides..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-transparent focus:border-orange-500 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs font-medium">
            <button
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Store className="w-4 h-4 text-blue-600" /> Home
            </button>
            <button
              onClick={() => { setActiveTab('products'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <ShoppingBag className="w-4 h-4 text-orange-600" /> Products
            </button>
            <button
              onClick={() => { setActiveTab('services'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Wrench className="w-4 h-4 text-purple-600" /> Services & Satellite
            </button>
            <button
              onClick={() => { setActiveTab('stays'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Home className="w-4 h-4 text-emerald-600" /> Stays & Shop Rentals
            </button>
            <button
              onClick={() => { setActiveTab('real_estate'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Building2 className="w-4 h-4 text-amber-600" /> Real Estate
            </button>
            <button
              onClick={() => { setActiveTab('rides'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Car className="w-4 h-4 text-cyan-600" /> Book a Ride
            </button>
            <button
              onClick={() => { setActiveTab('shops'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <Store className="w-4 h-4 text-indigo-600" /> Seller Stores
            </button>
            <button
              onClick={() => { setActiveTab('payscrow'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <ShieldCheck className="w-4 h-4 text-green-600" /> Escrow Protection
            </button>
            <button
              onClick={() => { setActiveTab('our_story'); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <BookOpen className="w-4 h-4 text-orange-500" /> Our Story
            </button>
            <button
              type="button"
              onClick={() => { onOpenCart(); setMobileMenuOpen(false); }}
              title="Shopping Cart"
              aria-label="Shopping Cart"
              className="group relative flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
            >
              <ShoppingBag className="w-4 h-4 text-orange-600" />
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 bg-[#071b49] text-white rounded-full text-[10px] leading-none font-bold">
                  {cartCount}
                </span>
              )}
              <span className="pointer-events-none absolute left-8 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow z-50">
                Shopping Cart
              </span>
            </button>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            {isOwnerUser && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenAdmin) onOpenAdmin();
                  else setActiveTab('admin');
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg bg-slate-900 dark:bg-slate-800 text-orange-400 border border-slate-700"
              >
                <Lock className="w-3.5 h-3.5" />
                Owner / Admin Dashboard
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveTab('home');
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website Home
            </button>

            {!isInstalled && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenInstallApp) onOpenInstallApp();
                  else if (isInstallable) install();
                  else setShowIOSHint(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-white"
              >
                <Download className="w-4 h-4" />
                Install Bizmart Store App
              </button>
            )}

            {currentUser ? (
              <button
                onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 px-3 text-xs font-bold rounded-lg bg-[#071b49] text-white text-center"
              >
                Open My Multi-Role Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (onOpenRegister) onOpenRegister();
                  else onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-3 text-xs font-bold rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-center flex items-center justify-center gap-1.5"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* iOS PWA Install Guide Modal */}
      {showIOSHint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Install Bizmart Store on iOS</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
              To install on your iPhone or iPad:<br />
              1. Tap the <strong>Share</strong> button at the bottom of Safari.<br />
              2. Scroll down and choose <strong>Add to Home Screen</strong>.
            </p>
            <button
              onClick={() => setShowIOSHint(false)}
              className="mt-5 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs rounded-lg transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
