import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle2, ShieldCheck, ArrowRight, Store, Star, X, ShoppingBag } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Product } from '../types/marketplace';

export const ContactPage: React.FC = () => {
  const { settings } = useMarketplace();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setEmail('');
      setMessage('');
    }, 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 pb-20">
      <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
          We Are Here For You
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Contact GlobalBizMart
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          Need support with an escrow transaction, listing assistance, or business inquiries? Our team is available 24/7.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Contact info cards */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 text-xs">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">Direct Phone &amp; WhatsApp</h4>
              <p className="text-slate-500 mt-0.5">{settings.supportWhatsAppNumber}</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Available 24/7</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 text-xs">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">Official Email</h4>
              <p className="text-slate-500 mt-0.5">support@globalbizmart.com</p>
              <p className="text-[11px] text-slate-400 mt-1">Typical response within 2 hours</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 text-xs">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">Operating Hubs</h4>
              <p className="text-slate-500 mt-0.5">Lagos (Ikeja &amp; Lekki) · Owerri · Abuja, Nigeria</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Message Delivered</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Thank you for contacting GlobalBizMart. A member of our support team will respond shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Send Us an Official Message</h3>
              
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Samuel Adekunle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. samuel@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">How can we assist you?</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry, order question, or partnership idea..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition shadow"
              >
                Dispatch Message
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export const HowItWorksPage: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 pb-20 text-slate-800 dark:text-slate-200">
      <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-200">
          Clear, Fearless Commerce
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          How GlobalBizMart Works
        </h1>
        <p className="text-xs sm:text-sm text-slate-100 max-w-xl mx-auto leading-relaxed">
          Learn how buyers, sellers, service providers, short-let hosts, and ride drivers interact seamlessly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 font-bold flex items-center justify-center">
            A
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">For Shoppers &amp; Buyers</h3>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Browse freely as a guest. When you find an item or service you love, sign up in 30 seconds. Pay into PayScrow Escrow where your money is 100% safeguarded until delivery. Inspect the package; once satisfied, release funds to the seller.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 font-bold flex items-center justify-center">
            B
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">For Independent Sellers</h3>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Upload products, pictures, and short videos up to 60 seconds or link YouTube demonstrations. Sell with 0% platform commission deducted at launch. When an order arrives, see that funds are locked in PayScrow before shipping.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 font-bold flex items-center justify-center">
            C
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">For Accommodation Hosts</h3>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            List luxury serviced apartments, daily short-lets, yearly tenancy apartments, or commercial retail shops. Enable <strong>Pay at Property</strong> so guests reserve safely and pay balance upon physical check-in.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-600 font-bold flex items-center justify-center">
            D
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">For Skilled Artisans &amp; Drivers</h3>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Satellite television technicians (DSTV/GOTV/StarTimes), electricians, caterers, and drivers (cabs, dispatch bikes, keke tricycles) receive direct enquiries and call bookings from clients in their immediate neighbourhood.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ShopsPage: React.FC<{
  setActiveTab: (tab: string) => void;
  onOpenProductDetail?: (p: Product) => void;
  onStartChat?: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onRequireAuth?: () => void;
}> = ({ setActiveTab, onOpenProductDetail, onStartChat, onRequireAuth }) => {
  const { allUsers, products, reviews, currentUser } = useMarketplace();
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);

  const registeredSellers = allUsers.filter((u) => u.roles.includes('seller') || u.shopName);
  const storefrontMap = new Map<
    string,
    { id: string; name: string; handle: string; location: string; description: string; avatar: string; count: number; rating: number; verified: boolean }
  >();

  registeredSellers.forEach((u) => {
    const sellerProducts = products.filter((p) => p.sellerId === u.id);
    const avgRating =
      sellerProducts.length > 0
        ? Number((sellerProducts.reduce((sum, p) => sum + p.sellerRating, 0) / sellerProducts.length).toFixed(1))
        : 4.9;
    storefrontMap.set(u.id, {
      id: u.id,
      name: u.shopName || u.name,
      handle: `@${u.username}`,
      location: `${u.city}, ${u.state}`,
      description: u.shopDescription || u.bio || 'Verified retailer on GlobalBizMart.',
      avatar: u.avatar || '/pwa-192x192.png',
      count: sellerProducts.length,
      rating: avgRating,
      verified: u.isVerified
    });
  });

  products.forEach((p) => {
    const existing = storefrontMap.get(p.sellerId);
    if (existing) {
      if (!registeredSellers.some((u) => u.id === p.sellerId)) {
        existing.count += 1;
      }
    } else {
      storefrontMap.set(p.sellerId, {
        id: p.sellerId,
        name: p.sellerName,
        handle: p.location,
        location: `${p.city}, ${p.state}`,
        description: `Shop verified ${p.category.toLowerCase()} listings covered by PayScrow Escrow Protection.`,
        avatar: '/pwa-192x192.png',
        count: 1,
        rating: p.sellerRating || 4.8,
        verified: p.sellerVerified
      });
    }
  });

  const storefronts = Array.from(storefrontMap.values());
  const selectedSeller = selectedSellerId ? storefrontMap.get(selectedSellerId) || null : null;
  const selectedSellerProducts = selectedSeller ? products.filter((p) => p.sellerId === selectedSeller.id) : [];
  const selectedSellerReviews = selectedSeller
    ? reviews.filter((r) => r.targetType === 'product' || r.targetType === 'platform').slice(0, 3)
    : [];

  return (
    <div className="space-y-8 pb-16">
      <div className="bg-gradient-to-r from-[#071b49] via-[#1e1b4b] to-[#0b1f4c] rounded-3xl p-8 text-white shadow-xl">
        <span className="block text-[20px] font-bold tracking-tight text-orange-400">
          Independent Business Storefronts
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-1">
          Public Seller Profiles &amp; Stores
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-xl">
          Discover verified local merchants, tech shops, and fashion boutiques. Browse public seller profiles, products, prices, and customer reviews anytime.
        </p>
      </div>

      {storefronts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-xs text-slate-500">
          No storefronts listed yet. Create an account to open your first shop with 0% commission.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {storefronts.map((s) => (
            <div
              key={s.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex items-center gap-3">
                <img src={s.avatar} alt={s.name} className="w-12 h-12 rounded-full object-cover border-2 border-orange-500 bg-slate-100" />
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1 truncate">
                    <span className="truncate">{s.name}</span>
                    {s.verified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    {s.handle} · {s.location}
                  </p>
                  <p className="text-[11px] text-amber-500 font-bold flex items-center gap-0.5 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {s.rating}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {s.description}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">{s.count} Product(s) Listed</span>
                <button
                  type="button"
                  onClick={() => setSelectedSellerId(s.id)}
                  className="px-3 py-1.5 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition"
                >
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Public Seller Profile Modal */}
      {selectedSeller && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 bg-gradient-to-r from-[#071b49] to-[#1e1b4b] text-white flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img src={selectedSeller.avatar} alt={selectedSeller.name} className="w-14 h-14 rounded-full object-cover border-2 border-orange-400 bg-white" />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-1.5 truncate">
                    <span className="truncate">{selectedSeller.name}</span>
                    {selectedSeller.verified && <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </h3>
                  <p className="text-xs text-slate-300">{selectedSeller.location} · ★ {selectedSeller.rating} Public Rating</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSellerId(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-slate-900 dark:text-white mb-1">About This Storefront</p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedSeller.description}</p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Published Products &amp; Prices ({selectedSellerProducts.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSellerId(null);
                      setActiveTab('products');
                    }}
                    className="text-orange-600 font-bold hover:underline text-[11px]"
                  >
                    Browse All Products
                  </button>
                </div>

                {selectedSellerProducts.length === 0 ? (
                  <p className="text-slate-500">No active product listings published yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedSellerProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedSellerId(null);
                          onOpenProductDetail?.(p);
                        }}
                        className="flex gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-400 cursor-pointer transition bg-white dark:bg-slate-900"
                      >
                        <img src={p.images[0]} alt={p.title} className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100" />
                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <p className="font-bold text-slate-900 dark:text-white line-clamp-2">{p.title}</p>
                          <p className="font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
                            ₦{p.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                  Public Customer Reviews
                </h4>
                <div className="space-y-2">
                  {selectedSellerReviews.map((rev) => (
                    <div key={rev.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{rev.authorName}</span>
                        <span className="text-amber-500 font-bold">★ {rev.rating}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">&ldquo;{rev.comment}&rdquo;</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    setSelectedSellerId(null);
                    onRequireAuth?.();
                    return;
                  }
                  const target = selectedSeller;
                  setSelectedSellerId(null);
                  onStartChat?.({ id: target.id, name: target.name, avatar: target.avatar, role: 'Seller' });
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 text-orange-400" />
                {currentUser ? 'Message Storefront' : 'Sign In to Message'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSellerId(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
