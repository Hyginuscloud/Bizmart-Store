import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  FileCheck, 
  Phone, 
  MessageSquare, 
  Mail, 
  Video, 
  Calendar, 
  Search,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { RealEstateListing } from '../types/marketplace';
import { SearchableLocationPicker } from '../components/SearchableLocationPicker';
import { matchesNigerianLocation } from '../data/nigerianStates';

interface RealEstatePageProps {
  onOpenRealEstateDetail: (re: RealEstateListing) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onStartEmail: (targetInfo: { id: string; type: 'real_estate'; title: string; recipientName: string; recipientRole: string }) => void;
  onOpenAddRealEstate: () => void;
}

export const RealEstatePage: React.FC<RealEstatePageProps> = ({
  onOpenRealEstateDetail,
  onStartChat,
  onStartEmail,
  onOpenAddRealEstate
}) => {
  const { realEstate } = useMarketplace();
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedTitle, setSelectedTitle] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const types = [
    { id: 'All', label: 'All Real Estate' },
    { id: 'land_for_sale', label: 'Lands for Sale' },
    { id: 'house_for_sale', label: 'Houses for Sale' },
    { id: 'house_for_rent', label: 'Houses for Rent' },
    { id: 'shop_rental', label: 'Commercial Shops' }
  ];

  const titles = ['All', 'C of O', "Governor's Consent", 'Gazette', 'Deed of Assignment', 'Registered Survey'];

  const filtered = realEstate.filter((re) => {
    const matchesType = selectedType === 'All' || re.propertyType === selectedType;
    const matchesTitle = selectedTitle === 'All' || re.titleDocument === selectedTitle;
    const matchesLoc = matchesNigerianLocation(selectedLocation, [re.city, re.state, re.location]);
    const matchesSearch = !search.trim() || 
      re.title.toLowerCase().includes(search.toLowerCase()) || 
      re.description.toLowerCase().includes(search.toLowerCase()) ||
      re.location.toLowerCase().includes(search.toLowerCase()) ||
      re.agentCompany.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesTitle && matchesLoc && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#b45309] to-[#0b1f4c] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center px-4 py-1.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[20px] font-bold mb-3">
            <span>Verified Title Documents · Registered Realtors</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Real Estate &amp; Properties
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
            Acquire dry titled land, contemporary smart duplexes, luxury rental houses, and high foot-traffic commercial shops across Nigeria. All listings feature verified title documents (C of O, Governor's Consent, Gazette).
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedType('land_for_sale')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md transition"
            >
              Browse Lands for Sale
            </button>
            <button
              onClick={() => setSelectedType('house_for_sale')}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition"
            >
              Browse Houses for Sale
            </button>
            <button
              onClick={onOpenAddRealEstate}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/25 transition"
            >
              List Property as Agent / Owner
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 scrollbar-none">
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedType(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedType === t.id
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.label}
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
          <select
            value={selectedTitle}
            onChange={(e) => setSelectedTitle(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            {titles.map((t) => (
              <option key={t} value={t}>Title Document: {t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Real Estate Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((re) => (
          <div
            key={re.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div 
              className="relative aspect-16/9 bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
              onClick={() => onOpenRealEstateDetail(re)}
            >
              <img
                src={re.images[0]}
                alt={re.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-amber-900/90 text-white backdrop-blur-sm flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-amber-300" /> Title: {re.titleDocument}
              </span>
              {re.isVerifiedTitle && (
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-600 text-white flex items-center gap-1 shadow">
                  <ShieldCheck className="w-3 h-3" /> Verified Title
                </span>
              )}
            </div>

            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>{re.location}, {re.city}, {re.state}</span>
                </div>
                <h3 
                  onClick={() => onOpenRealEstateDetail(re)}
                  className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-amber-600 cursor-pointer"
                >
                  {re.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {re.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  <span className="text-[10px] px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold border border-amber-200 dark:border-amber-800">
                    Size: {re.sizeDimension}
                  </span>
                  {re.bedrooms && (
                    <span className="text-[10px] px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      {re.bedrooms} Beds · {re.bathrooms} Baths
                    </span>
                  )}
                  <span className="text-[10px] px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                    Agent: {re.agentCompany}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Property Price</span>
                  <span className="text-lg font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                    ₦{re.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenRealEstateDetail(re)}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    Book Inspection
                  </button>
                  <button
                    onClick={() => onStartChat({ id: re.agentId, name: re.agentName, role: 'Real Estate Agent' }, { type: 'real_estate', id: re.id, title: re.title, price: re.price, image: re.images[0] })}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Chat with Agent"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                  </button>
                  <a
                    href={`tel:${re.agentPhone}`}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Call Agent"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
