import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Users,
  ShieldCheck,
  MessageSquare,
  Mail,
  Search,
  Sparkles,
  BedDouble,
  Bath,
  Star,
  Zap,
  Video,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { StayListing } from '../types/marketplace';
import {
  PRIORITY_NIGERIAN_CITIES,
  STANDARD_ACCOMMODATION_FACILITIES,
  STAY_TYPE_LABEL_MAP,
  STAY_TYPE_OPTIONS,
  isAnnualStayType
} from '../data/stayOptions';

interface StaysPageProps {
  onOpenStayDetail: (s: StayListing) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onStartEmail: (targetInfo: { id: string; type: 'stay'; title: string; recipientName: string; recipientRole: string }) => void;
  onOpenListProperty: () => void;
}

export const StaysPage: React.FC<StaysPageProps> = ({
  onOpenStayDetail,
  onStartChat,
  onStartEmail,
  onOpenListProperty
}) => {
  const { stays, locations, isStayDateRangeAvailable } = useMarketplace();

  const [selectedType, setSelectedType] = useState<string>('All');
  const [locationQuery, setLocationQuery] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [minGuests, setMinGuests] = useState<number>(1);
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [instantOnly, setInstantOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(true);

  const toggleFacilityFilter = (fac: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const resetFilters = () => {
    setSelectedType('All');
    setLocationQuery('');
    setCheckInDate('');
    setCheckOutDate('');
    setMinGuests(1);
    setMinBedrooms(0);
    setMinPrice('');
    setMaxPrice('');
    setSelectedFacilities([]);
    setVerifiedOnly(false);
    setInstantOnly(false);
    setMinRating(0);
  };

  const locationSuggestions = useMemo(() => {
    const merged = new Set([
      ...PRIORITY_NIGERIAN_CITIES,
      ...locations.states,
      ...locations.cities,
      ...locations.neighbourhoods
    ]);
    return Array.from(merged);
  }, [locations]);

  const filteredStays = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : 0;
    const maxP = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;

    return stays.filter((st) => {
      if (st.isPaused) return false;
      if (selectedType !== 'All' && st.stayType !== selectedType) return false;

      if (q) {
        const hay = `${st.title} ${st.description} ${st.country} ${st.state} ${st.city} ${st.addressOrArea}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (minGuests > 1 && (st.maxGuests || 1) < minGuests) return false;
      if (minBedrooms > 0 && (st.bedrooms || 0) < minBedrooms) return false;

      const effectivePrice = isAnnualStayType(st.stayType)
        ? st.yearlyPrice || st.dailyPrice
        : st.dailyPrice || st.weeklyPrice || st.monthlyPrice || 0;
      if (effectivePrice < minP || effectivePrice > maxP) return false;

      if (verifiedOnly && !st.hostVerified) return false;
      if (instantOnly && !st.instantBooking) return false;
      if (minRating > 0 && (st.rating || 0) < minRating) return false;

      if (selectedFacilities.length > 0) {
        const stayFacs = st.facilities.map((f) => f.toLowerCase());
        const hasAll = selectedFacilities.every((req) => {
          const r = req.toLowerCase();
          return stayFacs.some((sf) => sf.includes(r) || r.includes(sf));
        });
        if (!hasAll) return false;
      }

      // Live availability check when user specifies check-in & check-out dates
      if (checkInDate && checkOutDate) {
        const check = isStayDateRangeAvailable(st.id, checkInDate, checkOutDate);
        if (!check.available) return false;
      }

      return true;
    });
  }, [
    stays,
    selectedType,
    locationQuery,
    checkInDate,
    checkOutDate,
    minGuests,
    minBedrooms,
    minPrice,
    maxPrice,
    selectedFacilities,
    verifiedOnly,
    instantOnly,
    minRating,
    isStayDateRangeAvailable
  ]);

  const activeFilterCount =
    (selectedType !== 'All' ? 1 : 0) +
    (locationQuery.trim() ? 1 : 0) +
    (checkInDate && checkOutDate ? 1 : 0) +
    (minGuests > 1 ? 1 : 0) +
    (minBedrooms > 0 ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    selectedFacilities.length +
    (verifiedOnly ? 1 : 0) +
    (instantOnly ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  return (
    <div className="space-y-6 pb-16">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#047857] to-[#0b1f4c] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center px-3.5 py-1 rounded-2xl bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-xs font-bold tracking-wider uppercase mb-3">
            STAYS &amp; SHORT-LETS
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Airbnb-Style Stays, Short-Lets, B&amp;Bs &amp; Rentals
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
            Book furnished short-let apartments, serviced flats, duplexes, private rooms, B&amp;Bs, vacation homes, hotel-style rooms, and yearly rentals across Lagos, Abuja, Owerri, Port Harcourt, Enugu, Onitsha, Aba, Uyo, Calabar, Benin City, Kano, Ibadan, and beyond.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedType('short_let')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition"
            >
              Short-Let Apartments
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('bed_and_breakfast')}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition"
            >
              Bed &amp; Breakfast
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('yearly_accommodation')}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition"
            >
              Yearly Rentals
            </button>
            <button
              type="button"
              onClick={onOpenListProperty}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/25 transition"
            >
              List Your Property
            </button>
          </div>
        </div>
      </div>

      {/* Prioritized Nigerian Cities Strip */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Popular Nigerian Accommodation Hubs
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setLocationQuery('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
              !locationQuery
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
            }`}
          >
            All Cities
          </button>
          {PRIORITY_NIGERIAN_CITIES.map((city) => {
            const active = locationQuery.toLowerCase() === city.toLowerCase();
            return (
              <button
                key={city}
                type="button"
                onClick={() => setLocationQuery(active ? '' : city)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comprehensive Search & Filter Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          {/* Location Search */}
          <div className="md:col-span-4 relative">
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Location (State, City or Neighbourhood)</label>
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-[31px]" />
            <input
              type="text"
              list="stays-location-suggestions"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="e.g. Lekki, Wuse 2, Owerri, Port Harcourt..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
            <datalist id="stays-location-suggestions">
              {locationSuggestions.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          {/* Check-in */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Check-in</label>
            <input
              type="date"
              value={checkInDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setCheckInDate(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Check-out */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Check-out</label>
            <input
              type="date"
              value={checkOutDate}
              min={checkInDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => setCheckOutDate(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Guests */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Guests</label>
            <input
              type="number"
              min={1}
              max={30}
              value={minGuests}
              onChange={(e) => setMinGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Filter toggle / Reset */}
          <div className="md:col-span-2 flex items-end gap-1.5">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((v) => !v)}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset all filters"
                className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {showAdvancedFilters && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Property Type */}
              <div className="col-span-2 sm:col-span-1 lg:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Property Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="All">All Property Types (18)</option>
                  {STAY_TYPE_OPTIONS.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Min Bedrooms</label>
                <select
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value={0}>Any</option>
                  <option value={1}>1+ Bedroom</option>
                  <option value={2}>2+ Bedrooms</option>
                  <option value={3}>3+ Bedrooms</option>
                  <option value={4}>4+ Bedrooms</option>
                </select>
              </div>

              {/* Price Min / Max */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Min Price (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Max Price (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Any"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Guest Rating */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Guest Rating</label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5★ &amp; up</option>
                  <option value={4}>4.0★ &amp; up</option>
                  <option value={3.5}>3.5★ &amp; up</option>
                </select>
              </div>
            </div>

            {/* Verified / Instant Booking Toggles */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="accent-emerald-600" />
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Hosts Only
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={instantOnly} onChange={(e) => setInstantOnly(e.target.checked)} className="accent-amber-500" />
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Instant Booking Available
              </label>
            </div>

            {/* Facilities Filter Chips */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase text-slate-500">Facilities</p>
              <div className="flex flex-wrap gap-1.5">
                {STANDARD_ACCOMMODATION_FACILITIES.map((fac) => {
                  const active = selectedFacilities.includes(fac);
                  return (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => toggleFacilityFilter(fac)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {fac}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filteredStays.length}</strong> available propert{filteredStays.length === 1 ? 'y' : 'ies'}
          {checkInDate && checkOutDate ? ` for ${checkInDate} → ${checkOutDate}` : ''}
        </span>
      </div>

      {/* Stays Grid */}
      {filteredStays.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
          <p className="font-bold text-sm text-slate-800 dark:text-slate-200">No accommodations match your current filters</p>
          <p className="text-xs text-slate-500">Try widening your dates, removing a facility requirement, or clearing the location filter.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStays.map((st) => {
            const isAnnual = isAnnualStayType(st.stayType);
            const displayPrice = isAnnual ? st.yearlyPrice || st.dailyPrice : st.dailyPrice;
            const priceLabel = isAnnual ? 'Per Year' : 'Per Night';
            const hasVideo = Boolean(st.videoUrl || st.youtubeUrl);

            return (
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
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-emerald-900/90 text-white backdrop-blur-sm">
                    {STAY_TYPE_LABEL_MAP[st.stayType] || st.stayType.replace(/_/g, ' ')}
                  </span>
                  <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
                    {st.isSponsored && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white shadow inline-flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> Sponsored
                      </span>
                    )}
                    {hasVideo && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-900/85 text-white inline-flex items-center gap-0.5">
                        <Video className="w-2.5 h-2.5" /> Video
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1">
                    {st.payAtPropertyAvailable && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-white/95 dark:bg-slate-900/90 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-500/30">
                        ✓ Pay at Property
                      </span>
                    )}
                    {st.instantBooking && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-400 text-slate-950 shadow-sm inline-flex items-center gap-0.5">
                        <Zap className="w-2.5 h-2.5" /> Instant Book
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">{st.addressOrArea}, {st.city}, {st.state}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-bold text-slate-800 dark:text-slate-200 shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {st.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3
                      onClick={() => onOpenStayDetail(st)}
                      className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-emerald-600 cursor-pointer"
                    >
                      {st.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1"><BedDouble className="w-3 h-3" /> {st.bedrooms} bed</span>
                      <span className="inline-flex items-center gap-1"><Bath className="w-3 h-3" /> {st.bathrooms} bath</span>
                      <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" /> {st.maxGuests} max</span>
                      {st.hostVerified && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {st.facilities.slice(0, 4).map((f) => (
                        <span key={f} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {f}
                        </span>
                      ))}
                      {st.facilities.length > 4 && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          +{st.facilities.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block">{priceLabel}</span>
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        ₦{displayPrice.toLocaleString()}
                      </span>
                      {(st.weeklyPrice || st.monthlyPrice) && (
                        <span className="block text-[9px] text-slate-400">
                          {st.weeklyPrice ? `₦${st.weeklyPrice.toLocaleString()}/wk` : ''}
                          {st.weeklyPrice && st.monthlyPrice ? ' · ' : ''}
                          {st.monthlyPrice ? `₦${st.monthlyPrice.toLocaleString()}/mo` : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenStayDetail(st)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        Book / View
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChat({ id: st.hostId, name: st.hostName, role: 'Host' }, { type: 'stay', id: st.id, title: st.title, price: displayPrice, image: st.images[0] })}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Chat with Host"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartEmail({ id: st.id, type: 'stay', title: st.title, recipientName: st.hostName, recipientRole: 'Property Host' })}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Email Host"
                      >
                        <Mail className="w-3.5 h-3.5 text-purple-600" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
