import React, { useEffect, useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  ShieldCheck, 
  MessageSquare, 
  Mail, 
  Video, 
  ExternalLink,
  ChevronDown,
  Sparkles,
  Lock
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Product } from '../types/marketplace';
import { SearchableLocationPicker } from '../components/SearchableLocationPicker';
import { matchesNigerianLocation } from '../data/nigerianStates';

interface ProductsPageProps {
  onOpenProductDetail: (p: Product) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onStartEmail: (targetInfo: { id: string; type: 'product'; title: string; recipientName: string; recipientRole: string }) => void;
  onOpenSellProduct?: () => void;
  externalSearchQuery?: string;
  onRequireAuth?: () => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  onOpenProductDetail,
  onStartChat,
  onStartEmail,
  onOpenSellProduct,
  externalSearchQuery,
  onRequireAuth
}) => {
  const { products, addToCart, currentUser } = useMarketplace();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [search, setSearch] = useState<string>(externalSearchQuery || '');
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high'>('featured');

  useEffect(() => {
    if (typeof externalSearchQuery === 'string') {
      setSearch(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  const categories = [
    'All',
    'Selling digital products',
    'Electronics',
    'Fashion',
    'Home & Living',
    'Beauty & Personal Care',
    'Food & Groceries',
    'Vehicles & Automotive',
    'Sports & Fitness'
  ];

  const filteredProducts = products.filter((p) => {
    if (p.isPaused) return false;
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesCity = matchesNigerianLocation(selectedCity, [p.city, p.state, p.location]);
    const matchesSearch = !search.trim() || 
      p.title.toLowerCase().includes(search.toLowerCase()) || 
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesCity && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'price_low') return a.price - b.price;
    if (sortBy === 'price_high') return b.price - a.price;
    return (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0);
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Page Header */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#1e1035] rounded-3xl p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="block text-[20px] font-bold tracking-tight text-orange-400">
              Global Multi-Vendor Storefronts
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Product Marketplace
            </h1>
            <div className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed space-y-0.5">
              <p className="block">
                Browse verified electronics, fashion, groceries, and home appliances. Every transaction is covered with
              </p>
              <p className="block font-bold text-white">
                0% Platform Commission and PayScrow Escrow Guarantee.
              </p>
            </div>
          </div>
          {onOpenSellProduct && (
            <button
              type="button"
              onClick={onOpenSellProduct}
              className="shrink-0 self-start px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4" />
              Upload Product
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by keyword or brand..."
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <SearchableLocationPicker
              selectedLocation={selectedCity}
              onSelectLocation={setSelectedCity}
              variant="dark"
            />
          </div>
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0b1f4c] border border-white/20 text-white text-xs focus:outline-none"
            >
              <option value="featured" className="bg-slate-900 text-white">Sort: Featured &amp; Sponsored</option>
              <option value="price_low" className="bg-slate-900 text-white">Sort: Price Low to High</option>
              <option value="price_high" className="bg-slate-900 text-white">Sort: Price High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">No products match your criteria</h3>
          <p className="text-xs text-slate-500 mt-1">Try clearing filters or switching location.</p>
          <button
            onClick={() => { setSelectedCategory('All'); setSelectedCity('All'); setSearch(''); }}
            className="mt-4 px-4 py-2 bg-orange-500 text-white text-xs font-bold rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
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
                <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
                  {p.isSponsored && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white shadow-sm flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> Sponsored
                    </span>
                  )}
                  {(p.isDigital || p.category === 'Selling digital products') && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-600 text-white shadow-sm">
                      Digital Product
                    </span>
                  )}
                </div>
                {(p.videoUrl || p.youtubeUrl) && (
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white flex items-center gap-1 shadow-sm">
                    <Video className="w-3 h-3" /> Video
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
                    {p.currency === 'USD' ? '$' : p.currency === 'GBP' ? '£' : p.currency === 'EUR' ? '€' : p.currency === 'GHS' ? '₵' : p.currency === 'KES' ? 'KSh ' : '₦'}
                    {p.price.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    <span>{p.sellerName}</span>
                    <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {p.sellerRating}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth?.();
                        return;
                      }
                      addToCart(p, 1);
                    }}
                    className="flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm"
                  >
                    {currentUser ? (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" /> Buy
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Buy
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth?.();
                        return;
                      }
                      onStartChat({ id: p.sellerId, name: p.sellerName, role: 'Seller' }, { type: 'product', id: p.id, title: p.title, price: p.price, image: p.images[0] });
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title={currentUser ? 'Chat with Seller' : 'Sign in to Chat with Seller'}
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth?.();
                        return;
                      }
                      onStartEmail({ id: p.id, type: 'product', title: p.title, recipientName: p.sellerName, recipientRole: 'Seller' });
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title={currentUser ? 'Email Seller' : 'Sign in to Email Seller'}
                  >
                    <Mail className="w-4 h-4 text-purple-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
