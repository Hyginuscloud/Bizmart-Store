import React from 'react';
import { 
  ShoppingBag, 
  Wrench, 
  Home, 
  Building2, 
  Car, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Video, 
  Check, 
  Users, 
  Calendar,
  Sparkles,
  ExternalLink,
  Download,
  HelpCircle,
  FileText
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { PayScrowProtectionBanner } from '../components/PayScrowProtectionBanner';
import { InstallAppSection } from '../components/InstallAppSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { Product, ServiceListing, StayListing, RealEstateListing, RideListing } from '../types/marketplace';

interface HomePageProps {
  setActiveTab: (tab: string) => void;
  onOpenProductDetail: (p: Product) => void;
  onOpenServiceDetail: (s: ServiceListing) => void;
  onOpenStayDetail: (st: StayListing) => void;
  onOpenRealEstateDetail: (re: RealEstateListing) => void;
  onOpenRideDetail: (r: RideListing) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onRequireAuth?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  setActiveTab,
  onOpenProductDetail,
  onOpenServiceDetail,
  onOpenStayDetail,
  onOpenRealEstateDetail,
  onOpenRideDetail,
  onStartChat,
  onRequireAuth
}) => {
  const { products, services, stays, realEstate, rides, addToCart, settings, currentUser } = useMarketplace();

  const sortedProducts = [...products].sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));
  const sortedServices = [...services].sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));
  const sortedStays = [...stays].sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));

  const sponsoredItems: Array<{
    key: string;
    label: string;
    title: string;
    location: string;
    price: number;
    image: string;
    onOpen: () => void;
  }> = [
    ...products.filter((p) => p.isSponsored).map((p) => ({
      key: `p_${p.id}`,
      label: 'Product',
      title: p.title,
      location: `${p.city}, ${p.state}`,
      price: p.price,
      image: p.images[0],
      onOpen: () => onOpenProductDetail(p)
    })),
    ...services.filter((s) => s.isSponsored).map((s) => ({
      key: `s_${s.id}`,
      label: 'Service',
      title: s.title,
      location: s.location,
      price: s.startingPrice,
      image: s.images[0],
      onOpen: () => onOpenServiceDetail(s)
    })),
    ...stays.filter((st) => st.isSponsored).map((st) => ({
      key: `st_${st.id}`,
      label: 'Stay',
      title: st.title,
      location: `${st.addressOrArea}, ${st.city}`,
      price: st.yearlyPrice || st.dailyPrice,
      image: st.images[0],
      onOpen: () => onOpenStayDetail(st)
    }))
  ].slice(0, 4);

  const handleGuestProtectedAddToCart = (p: Product) => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    addToCart(p, 1);
  };

  const handleGuestProtectedChat = (
    targetUser: { id: string; name: string; avatar?: string; role?: string },
    itemContext?: any
  ) => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    onStartChat(targetUser, itemContext);
  };

  return (
    <div className="space-y-12 pb-16">
      
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-[#071b49]">
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/hero_marketplace_global_1797550543710.jpg"
            alt="GlobalBizMart International Commerce"
            className="w-full h-full object-cover opacity-25 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071b49] via-[#071b49]/90 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl px-6 py-16 sm:px-12 sm:py-24 text-white">
          {/* Tagline: Bold and Font Size 20 */}
          {(settings.websiteContent?.heroTagline ?? 'Shop Local, Sell Global · A Global Marketplace in Your Neighbourhood') && (
            <div className="inline-block px-4 py-2 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[20px] font-bold mb-4 leading-snug">
              <span>{settings.websiteContent?.heroTagline ?? 'Shop Local, Sell Global · A Global Marketplace in Your Neighbourhood'}</span>
            </div>
          )}

          {/* Heading: Roll 1 & Roll 2 */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            <span className="block">{settings.websiteContent?.heroHeadingLine1 ?? 'Buy Products, Hire Artisans,'}</span>
            <span className="block text-orange-400">{settings.websiteContent?.heroHeadingLine2 ?? 'Book Stays & Rides.'}</span>
          </h1>

          {/* Description: 3 Rolls */}
          <div className="mt-5 text-sm sm:text-base text-slate-300 max-w-4xl leading-relaxed space-y-1.5">
            {(settings.websiteContent?.heroDescLine1 ?? 'GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let') && (
              <p className="block">
                {settings.websiteContent?.heroDescLine1 ?? 'GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let'}
              </p>
            )}
            {(settings.websiteContent?.heroDescLine2 ?? '& yearly apartment hosts, realtors, and local ride drivers in one complete ecosystem with 0% Platform Commission at launch') && (
              <p className="block font-medium text-slate-200">
                {settings.websiteContent?.heroDescLine2 ?? '& yearly apartment hosts, realtors, and local ride drivers in one complete ecosystem with 0% Platform Commission at launch'}
              </p>
            )}
            {(settings.websiteContent?.heroDescLine3 ?? 'and PayScrow Escrow Guarantee.') && (
              <p className="block font-semibold text-orange-300">
                {settings.websiteContent?.heroDescLine3 ?? 'and PayScrow Escrow Guarantee.'}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('products')}
              className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-lg shadow-orange-500/30 transition flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Explore Marketplace
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className="px-6 py-3 rounded-xl bg-indigo-600/90 hover:bg-indigo-600 text-white font-bold text-xs shadow-lg transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Selling Digital Products
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg transition flex items-center gap-2"
            >
              <Wrench className="w-4 h-4" />
              Find Satellite &amp; Services
            </button>
            <button
              onClick={() => setActiveTab('stays')}
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 backdrop-blur-sm transition flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Stays &amp; Rentals
            </button>
            <button
              onClick={() => setActiveTab('real_estate')}
              className="px-6 py-3 rounded-xl bg-amber-600/80 hover:bg-amber-600 text-white font-bold text-xs transition flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              Real Estate
            </button>
            <button
              onClick={() => setActiveTab('rides')}
              className="px-6 py-3 rounded-xl bg-cyan-600/80 hover:bg-cyan-600 text-white font-bold text-xs transition flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              Book a Ride
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">0%</p>
              <p className="text-slate-400 text-[11px] mt-0.5">Platform Commission</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">100%</p>
              <p className="text-slate-400 text-[11px] mt-0.5">PayScrow Protected</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">6 In 1</p>
              <p className="text-slate-400 text-[11px] mt-0.5">Multi-Role Architecture</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">Nigeria +</p>
              <p className="text-slate-400 text-[11px] mt-0.5">Global Expansion</p>
            </div>
          </div>
        </div>
      </section>

      {/* PayScrow Marketplace Broker Escrow Banner */}
      <PayScrowProtectionBanner onLearnMore={() => setActiveTab('payscrow')} />

      {/* SECTION 0: SPONSORED LISTINGS SHOWCASE */}
      {sponsoredItems.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Promoted Highlights
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Sponsored Listings
              </h2>
            </div>
            <button
              onClick={() => (currentUser ? setActiveTab('dashboard') : onRequireAuth?.())}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              Promote your listing <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sponsoredItems.map((item) => (
              <div
                key={item.key}
                onClick={item.onOpen}
                className="group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border-2 border-amber-400/70 dark:border-amber-600/60 overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white shadow flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" /> Sponsored
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-slate-900/80 text-white">
                    {item.label}
                  </span>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-500 shrink-0" /> {item.location}
                  </p>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-amber-600">
                    {item.title}
                  </h3>
                  <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                    ₦{item.price.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 1: FEATURED PRODUCTS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Authentic Goods &amp; Gadgets
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Featured Products &amp; Electronics
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-blue-900 dark:text-blue-400 hover:text-orange-500 flex items-center gap-1 transition"
          >
            View all products <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedProducts.slice(0, 4).map((p) => (
            <div
              key={p.id}
              className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div 
                className="relative aspect-4/3 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                onClick={() => onOpenProductDetail(p)}
              >
                <img
                  src={p.images[0]}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-slate-900/80 text-white backdrop-blur-sm">
                  {p.condition}
                </span>
                {p.isSponsored && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white flex items-center gap-0.5 shadow">
                    <Sparkles className="w-2.5 h-2.5" /> Sponsored
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{p.city}, {p.state}</span>
                  </div>
                  <h3 
                    onClick={() => onOpenProductDetail(p)}
                    className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-2 hover:text-orange-500 cursor-pointer"
                  >
                    {p.title}
                  </h3>
                </div>

                <div>
                  <div className="text-base font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
                    ₦{p.price.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    <span>Sold by {p.sellerName}</span>
                    <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {p.sellerRating}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() => handleGuestProtectedAddToCart(p)}
                    className="flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> {currentUser ? 'Add to Cart' : 'Sign In to Buy'}
                  </button>
                  <button
                    onClick={() => handleGuestProtectedChat({ id: p.sellerId, name: p.sellerName, role: 'Seller' }, { type: 'product', id: p.id, title: p.title, price: p.price, image: p.images[0] })}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title={currentUser ? 'Chat with Seller' : 'Sign in to Chat with Seller'}
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: SERVICES & SATELLITE TV TECHNICIANS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Verified Artisans &amp; Specialists
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Services &amp; Satellite TV Installation
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('services')}
            className="text-xs font-bold text-purple-700 dark:text-purple-400 hover:underline flex items-center gap-1"
          >
            Explore all services <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sortedServices.map((s) => (
            <div
              key={s.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div 
                className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
                onClick={() => onOpenServiceDetail(s)}
              >
                <img
                  src={s.images[0]}
                  alt={s.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-purple-900/90 text-white backdrop-blur-sm">
                  {s.category}
                </span>
                {s.isSponsored && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white flex items-center gap-0.5 shadow">
                    <Sparkles className="w-2.5 h-2.5" /> Sponsored
                  </span>
                )}
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-500 text-white">
                  {s.availability}
                </span>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <img src={s.providerAvatar} alt={s.providerName} className="w-7 h-7 rounded-full object-cover" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{s.providerName}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{s.experienceYears} Years Experience</p>
                    </div>
                  </div>
                  <h3 
                    onClick={() => onOpenServiceDetail(s)}
                    className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-purple-600 cursor-pointer"
                  >
                    {s.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {s.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Starting Fee</span>
                    <span className="text-sm font-extrabold text-purple-600 dark:text-purple-400 tabular-nums">
                      ₦{s.startingPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleGuestProtectedChat({ id: s.providerId, name: s.providerName, avatar: s.providerAvatar, role: 'Service Provider' }, { type: 'service', id: s.id, title: s.title, price: s.startingPrice, image: s.images[0] })}
                      className="px-3 py-1.5 rounded-lg bg-[#071b49] text-white text-xs font-semibold hover:bg-blue-900 transition flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Chat
                    </button>
                    <a
                      href={`tel:${s.providerPhone}`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Direct Call"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: STAYS, SHORT-LETS, YEARLY ACCOMMODATION & SHOP RENTAL */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Verified Apartments, Annual Leases &amp; Commercial Units
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Stays, Short-Lets &amp; Shop Rentals
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('stays')}
            className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            Browse all properties <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sortedStays.map((st) => (
            <div
              key={st.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div 
                className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
                onClick={() => onOpenStayDetail(st)}
              >
                <img
                  src={st.images[0]}
                  alt={st.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-emerald-900/90 text-white backdrop-blur-sm capitalize">
                  {st.stayType.replace(/_/g, ' ')}
                </span>
                {st.isSponsored && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white flex items-center gap-0.5 shadow">
                    <Sparkles className="w-2.5 h-2.5" /> Sponsored
                  </span>
                )}
                {st.payAtPropertyAvailable && (
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-white/90 text-slate-900 shadow-sm">
                    ✓ Pay at Property Option
                  </span>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    <span>{st.addressOrArea}, {st.city}</span>
                  </div>
                  <h3 
                    onClick={() => onOpenStayDetail(st)}
                    className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-emerald-600 cursor-pointer"
                  >
                    {st.title}
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {st.facilities.slice(0, 3).map((f) => (
                      <span key={f} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {st.stayType === 'yearly_accommodation' || st.stayType === 'shop_rental' ? 'Annual Rent' : 'Per Night'}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      ₦{(st.yearlyPrice || st.dailyPrice).toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => onOpenStayDetail(st)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                  >
                    Reserve Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: REAL ESTATE INTEGRATION */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Verified Lands, Smart Villas &amp; Commercial Plazas
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Real Estate with Verified Title Documents
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('real_estate')}
            className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            Explore real estate listings <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {realEstate.map((re) => (
            <div
              key={re.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col sm:flex-row"
            >
              <div 
                className="relative sm:w-1/2 aspect-4/3 sm:aspect-auto bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer shrink-0"
                onClick={() => onOpenRealEstateDetail(re)}
              >
                <img
                  src={re.images[0]}
                  alt={re.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-amber-900/90 text-white backdrop-blur-sm">
                  Title: {re.titleDocument}
                </span>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <MapPin className="w-3 h-3 text-amber-600" />
                    <span>{re.location}, {re.city}</span>
                  </div>
                  <h3 
                    onClick={() => onOpenRealEstateDetail(re)}
                    className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-amber-600 cursor-pointer"
                  >
                    {re.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Size: {re.sizeDimension} · Listed by {re.agentCompany}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Outright Price</span>
                    <span className="text-base font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                      ₦{re.price.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => onOpenRealEstateDetail(re)}
                    className="px-3.5 py-2 rounded-xl bg-[#071b49] text-white text-xs font-bold hover:bg-blue-900 transition"
                  >
                    Book Inspection
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: BOOK A RIDE & TRANSIT */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Ease Your Transportation Stress
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Book a Ride: Cabs, Dispatch Bikes, Keke &amp; Interstate
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('rides')}
            className="text-xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline flex items-center gap-1"
          >
            Find more rides near you <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rides.map((r) => (
            <div
              key={r.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <img src={r.avatar} alt={r.driverName} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{r.driverName}</h4>
                      <p className="text-[10px] text-slate-500 capitalize">{r.vehicleType.replace('_', ' ')} · {r.baseCity}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    r.isAvailableNow 
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {r.isAvailableNow ? '● Available' : 'Busy'}
                  </span>
                </div>

                <div className="py-3 space-y-1.5 text-xs">
                  <p className="text-slate-800 dark:text-slate-200 font-semibold">{r.vehicleModel}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Plate: {r.vehiclePlate}</p>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Routes: </span>
                    {r.popularRoutes.join(' · ')}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">From</span>
                  <span className="text-sm font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    ₦{r.startingFare.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenRideDetail(r)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition"
                  >
                    Book Ride
                  </button>
                  <a
                    href={`tel:${r.driverPhone}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION: OUR STORY · BUILT FOR REAL MARKET PEOPLE */}
      <section className="bg-gradient-to-br from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden border border-blue-900/40">
        <div className="max-w-3xl space-y-5">
          {(settings.websiteContent?.ourStoryBadge ?? 'Our Story · Built for Real Market People') && (
            <div className="text-[20px] font-bold text-orange-400">
              {settings.websiteContent?.ourStoryBadge ?? 'Our Story · Built for Real Market People'}
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
            {settings.websiteContent?.ourStoryTitle ?? 'Every Honest Business Deserves a Global Customer Base—Without Fear of Scam.'}
          </h2>
          
          {/* Professionally Arranged Stanzas */}
          <div className="space-y-4 text-sm sm:text-base leading-relaxed">
            <div className="pl-4 border-l-2 border-orange-500/80 space-y-2 text-slate-200">
              {(settings.websiteContent?.ourStoryPara1Line1 ?? 'For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:') && (
                <p>
                  {settings.websiteContent?.ourStoryPara1Line1 ?? 'For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:'}
                </p>
              )}
              {(settings.websiteContent?.ourStoryPara1Line2 ?? 'trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.') && (
                <p className="font-semibold text-orange-300">
                  {settings.websiteContent?.ourStoryPara1Line2 ?? 'trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.'}
                </p>
              )}
            </div>

            <div className="space-y-2 text-slate-300">
              {(settings.websiteContent?.ourStoryPara2Line1 ?? 'GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.') && (
                <p>
                  {settings.websiteContent?.ourStoryPara2Line1 ?? 'GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.'}
                </p>
              )}
              {(settings.websiteContent?.ourStoryPara2Line2 ?? 'With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,') && (
                <p>
                  {settings.websiteContent?.ourStoryPara2Line2 ?? 'With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,'}
                </p>
              )}
              {(settings.websiteContent?.ourStoryPara2Line3 ?? 'offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.') && (
                <p className="font-medium text-emerald-300">
                  {settings.websiteContent?.ourStoryPara2Line3 ?? 'offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.'}
                </p>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setActiveTab('our_story')}
              className="text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1.5 transition"
            >
              Read full story <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION: CUSTOMER REVIEWS & TESTIMONIALS */}
      <ReviewsSection onRequireAuth={onRequireAuth} />

      {/* SECTION: FAQs & TERMS AND CONDITIONS QUICK ACCESS */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Policies &amp; Support
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            FAQs, Buyer Safety &amp; Terms and Conditions
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Learn how OTP verification, guest browsing, PayScrow escrow, sponsored listings, and checkout commissions work before you trade.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('help')}
            className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition shadow-sm inline-flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" /> Browse FAQs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('legal_terms')}
            className="px-5 py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white text-xs font-bold transition inline-flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" /> Terms &amp; Conditions
          </button>
        </div>
      </section>

      {/* SECTION: INSTALL BIZMART STORE APP (PLACED AFTER OUR STORY) */}
      <InstallAppSection
        onBackToWebsite={() => {
          setActiveTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

    </div>
  );
};
