import React, { useState } from 'react';
import { 
  Wrench, 
  Tv, 
  Phone, 
  MessageSquare, 
  Mail, 
  MapPin, 
  Star, 
  CheckCircle, 
  Plus, 
  Video, 
  Search,
  Sparkles
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ServiceListing } from '../types/marketplace';
import { SearchableLocationPicker } from '../components/SearchableLocationPicker';
import { matchesNigerianLocation } from '../data/nigerianStates';
import { SuggestCategoryModal } from '../components/SuggestCategoryModal';

interface ServicesPageProps {
  onOpenServiceDetail: (s: ServiceListing) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onStartEmail: (targetInfo: { id: string; type: 'service'; title: string; recipientName: string; recipientRole: string }) => void;
  onOpenAddService: () => void;
  onRequireAuth?: () => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onOpenServiceDetail,
  onStartChat,
  onStartEmail,
  onOpenAddService,
  onRequireAuth
}) => {
  const { services, approvedCustomCategories } = useMarketplace();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [showSuggestModal, setShowSuggestModal] = useState(false);

  const categories = [
    'All',
    'Satellite & TV Installation',
    'Repairs & Maintenance',
    'Construction & Improvement',
    'Food, Catering & Bakery',
    'Beauty & Lifestyle',
    'Digital & Professional Services',
    'Cleaning & Domestic Services',
    'Custom User Services',
    ...approvedCustomCategories
  ];

  const filteredServices = services.filter((s) => {
    if (s.isPaused) return false;
    const matchesCat =
      selectedCategory === 'All' ||
      s.category === selectedCategory ||
      s.subcategory === selectedCategory;
    const matchesLoc = matchesNigerianLocation(selectedLocation, [
      s.city,
      s.state,
      s.location,
      s.serviceCoverage
    ]);
    const matchesSearch = !search.trim() || 
      s.title.toLowerCase().includes(search.toLowerCase()) || 
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.providerName.toLowerCase().includes(search.toLowerCase()) ||
      s.location.toLowerCase().includes(search.toLowerCase()) ||
      (s.subcategory || '').toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesLoc && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#0b1f4c] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center px-4 py-1.5 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-400/30 text-[20px] font-bold mb-3">
            <span>Certified Technicians · Satellite TV Specialists</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Services &amp; Skilled Professionals
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
            Find expert satellite TV dish installers (DSTV, GOTV, StarTimes), generator repairers, electricians, caterers, and digital contractors. Communicate directly, request quotations, and pay fearlessly.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory('Satellite & TV Installation')}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Tv className="w-4 h-4" />
              Satellite &amp; TV Installers
            </button>
            <button
              onClick={onOpenAddService}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/25 transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              List Your Service
            </button>
            <button
              type="button"
              onClick={() => setShowSuggestModal(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Other Services – Add Your Own Category
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
          <SearchableLocationPicker
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            variant="light"
            className="w-full sm:w-64"
          />
          <div className="relative w-full sm:w-56 shrink-0">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search satellite, generator, cakes..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredServices.map((s) => (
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
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-[#071b49]/90 text-white backdrop-blur-sm">
                {s.category}
              </span>
              {s.isSatelliteSpecialist && (
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-orange-500 text-white flex items-center gap-1 shadow">
                  <Tv className="w-3 h-3" /> DSTV/GOTV Certified
                </span>
              )}
            </div>

            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <img src={s.providerAvatar} alt={s.providerName} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{s.providerName}</h3>
                    <p className="text-[10px] text-slate-500">{s.experienceYears} Years · {s.location}</p>
                  </div>
                </div>
                <h4 
                  onClick={() => onOpenServiceDetail(s)}
                  className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-purple-600 cursor-pointer"
                >
                  {s.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {s.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Starting At</span>
                  <span className="text-sm font-extrabold text-purple-600 dark:text-purple-400 tabular-nums">
                    ₦{s.startingPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onStartChat({ id: s.providerId, name: s.providerName, avatar: s.providerAvatar, role: 'Service Provider' }, { type: 'service', id: s.id, title: s.title, price: s.startingPrice, image: s.images[0] })}
                    className="px-3 py-1.5 rounded-lg bg-[#071b49] text-white text-xs font-semibold hover:bg-blue-900 transition flex items-center gap-1"
                  >
                    <MessageSquare className="w-3 h-3" /> Chat
                  </button>
                  <button
                    onClick={() => onStartEmail({ id: s.id, type: 'service', title: s.title, recipientName: s.providerName, recipientRole: 'Service Provider' })}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Email Provider"
                  >
                    <Mail className="w-3.5 h-3.5 text-purple-500" />
                  </button>
                  <a
                    href={`tel:${s.providerPhone}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Direct Call"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <SuggestCategoryModal
        isOpen={showSuggestModal}
        onClose={() => setShowSuggestModal(false)}
        onRequireAuth={onRequireAuth}
      />

    </div>
  );
};
