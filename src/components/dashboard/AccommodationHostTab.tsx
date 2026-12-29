import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  PauseCircle,
  PlayCircle,
  Trash2,
  Sparkles,
  Calendar,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Star,
  Wallet,
  Zap
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { StayListing, StayOwnerRole, StayType } from '../../types/marketplace';
import { MediaUploadField } from './MediaUploadField';
import { AvailabilityCalendar } from '../AvailabilityCalendar';
import {
  PROPERTY_PHOTO_AREAS,
  STANDARD_ACCOMMODATION_FACILITIES,
  STAY_OWNER_ROLES,
  STAY_TYPE_LABEL_MAP,
  STAY_TYPE_OPTIONS,
  isAnnualStayType
} from '../../data/stayOptions';

interface AccommodationHostTabProps {
  onSponsor: (target: { type: 'stay'; id: string; title: string }) => void;
}

export const AccommodationHostTab: React.FC<AccommodationHostTabProps> = ({ onSponsor }) => {
  const {
    currentUser,
    stays,
    addStay,
    updateStay,
    deleteStay,
    stayBookings,
    updateStayBooking,
    getBookedDatesForStay,
    locations,
    directMessages,
    reviews,
    replyToReview
  } = useMarketplace();

  if (!currentUser) return null;

  const myStays = stays.filter((s) => s.hostId === currentUser.id);
  const myStayIds = new Set(myStays.map((s) => s.id));
  const myBookings = stayBookings.filter((b) => b.hostId === currentUser.id);
  const myEnquiries = directMessages.filter(
    (m) => m.receiverId === currentUser.id && m.itemContext?.type === 'stay'
  );
  const myReviews = reviews.filter(
    (r) =>
      (r.targetOwnerId === currentUser.id && r.targetType === 'stay') ||
      (r.targetId && myStayIds.has(r.targetId))
  );

  // Earnings & applicable charges (strictly for this host's own bookings)
  const grossEarnings = myBookings
    .filter((b) => ['Approved', 'Completed'].includes(b.status))
    .reduce((s, b) => s + b.subtotal, 0);
  const applicableCharges = myBookings
    .filter((b) => ['Approved', 'Completed'].includes(b.status))
    .reduce((s, b) => s + b.commissionAmount, 0);
  const netEarnings = Math.max(0, grossEarnings - applicableCharges);

  // Add/Edit Stay Form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [stayType, setStayType] = useState<StayType>('short_let');
  const [ownerRole, setOwnerRole] = useState<StayOwnerRole>('Property Owner');
  const [country, setCountry] = useState(currentUser.country || 'Nigeria');
  const [stateName, setStateName] = useState(currentUser.state || 'Lagos');
  const [city, setCity] = useState(currentUser.city || 'Lagos');
  const [area, setArea] = useState('');
  const [dailyPrice, setDailyPrice] = useState('');
  const [weeklyPrice, setWeeklyPrice] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [yearlyPrice, setYearlyPrice] = useState('');
  const [cleaningFee, setCleaningFee] = useState('0');
  const [securityDeposit, setSecurityDeposit] = useState('0');
  const [bedrooms, setBedrooms] = useState('1');
  const [bathrooms, setBathrooms] = useState('1');
  const [maxGuests, setMaxGuests] = useState('2');
  const [minStayDays, setMinStayDays] = useState('1');
  const [maxStayDays, setMaxStayDays] = useState('30');
  const [checkInTime, setCheckInTime] = useState('2:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('12:00 PM');
  const [houseRules, setHouseRules] = useState('No smoking indoors. Respect quiet hours after 10 PM.');
  const [cancellationPolicy, setCancellationPolicy] = useState('Free cancellation up to 48 hours before check-in. 50% refund thereafter.');
  const [facilities, setFacilities] = useState<string[]>(['Wi-Fi', 'Air conditioning', 'Security', 'Generator or backup power', '24-hour water']);
  const [customFacility, setCustomFacility] = useState('');
  const [payAtProperty, setPayAtProperty] = useState(true);
  const [instantBooking, setInstantBooking] = useState(false);
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser.phone || '');
  const [contactEmail, setContactEmail] = useState(currentUser.email || '');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  // Review reply state & calendar expand toggle
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openCalendarId, setOpenCalendarId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setStayType('short_let');
    setOwnerRole('Property Owner');
    setCountry(currentUser.country || 'Nigeria');
    setStateName(currentUser.state || 'Lagos');
    setCity(currentUser.city || 'Lagos');
    setArea('');
    setDailyPrice('');
    setWeeklyPrice('');
    setMonthlyPrice('');
    setYearlyPrice('');
    setCleaningFee('0');
    setSecurityDeposit('0');
    setBedrooms('1');
    setBathrooms('1');
    setMaxGuests('2');
    setMinStayDays('1');
    setMaxStayDays('30');
    setCheckInTime('2:00 PM');
    setCheckOutTime('12:00 PM');
    setHouseRules('No smoking indoors. Respect quiet hours after 10 PM.');
    setCancellationPolicy('Free cancellation up to 48 hours before check-in. 50% refund thereafter.');
    setFacilities(['Wi-Fi', 'Air conditioning', 'Security', 'Generator or backup power', '24-hour water']);
    setCustomFacility('');
    setPayAtProperty(true);
    setInstantBooking(false);
    setDescription('');
    setContactPhone(currentUser.phone || '');
    setContactEmail(currentUser.email || '');
    setImages([]);
    setVideoUrl('');
    setVideoThumbnail('');
    setYoutubeUrl('');
    setShowForm(false);
  };

  const openEdit = (st: StayListing) => {
    setEditingId(st.id);
    setTitle(st.title);
    setStayType(st.stayType);
    setOwnerRole(st.ownerRole || 'Property Owner');
    setCountry(st.country || 'Nigeria');
    setStateName(st.state || '');
    setCity(st.city || '');
    setArea(st.addressOrArea);
    setDailyPrice(st.dailyPrice ? String(st.dailyPrice) : '');
    setWeeklyPrice(st.weeklyPrice ? String(st.weeklyPrice) : '');
    setMonthlyPrice(st.monthlyPrice ? String(st.monthlyPrice) : '');
    setYearlyPrice(st.yearlyPrice ? String(st.yearlyPrice) : '');
    setCleaningFee(String(st.cleaningFee || 0));
    setSecurityDeposit(String(st.securityDeposit || 0));
    setBedrooms(String(st.bedrooms));
    setBathrooms(String(st.bathrooms));
    setMaxGuests(String(st.maxGuests));
    setMinStayDays(String(st.minStayDays || 1));
    setMaxStayDays(String(st.maxStayDays || 30));
    setCheckInTime(st.checkInTime);
    setCheckOutTime(st.checkOutTime);
    setHouseRules(st.houseRules);
    setCancellationPolicy(st.cancellationPolicy || 'Free cancellation up to 48 hours before check-in.');
    setFacilities(st.facilities || []);
    setCustomFacility('');
    setPayAtProperty(st.payAtPropertyAvailable);
    setInstantBooking(Boolean(st.instantBooking));
    setDescription(st.description);
    setContactPhone(st.hostPhone || currentUser.phone || '');
    setContactEmail(st.hostEmail || currentUser.email || '');
    setImages(st.images || []);
    setVideoUrl(st.videoUrl || '');
    setVideoThumbnail(st.videoThumbnail || '');
    setYoutubeUrl(st.youtubeUrl || '');
    setShowForm(true);
  };

  const toggleFacility = (name: string) => {
    setFacilities((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  };

  const handleAddCustomFacility = () => {
    const clean = customFacility.trim();
    if (!clean) return;
    if (!facilities.some((f) => f.toLowerCase() === clean.toLowerCase())) {
      setFacilities((prev) => [...prev, clean]);
    }
    setCustomFacility('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isAnnual = isAnnualStayType(stayType);
    const parsedDaily = Number(dailyPrice) || 0;
    const parsedWeekly = Number(weeklyPrice) || 0;
    const parsedMonthly = Number(monthlyPrice) || 0;
    const parsedYearly = Number(yearlyPrice) || 0;
    if (!title.trim()) return;
    if (isAnnual && parsedYearly <= 0 && parsedDaily <= 0) return;
    if (!isAnnual && parsedDaily <= 0 && parsedWeekly <= 0 && parsedMonthly <= 0) return;

    const finalImages =
      images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'];

    const payload = {
      title: title.trim(),
      stayType,
      ownerRole,
      description: description.trim() || 'Clean, secure accommodation available on GlobalBizMart.',
      country: country.trim() || 'Nigeria',
      state: stateName.trim() || currentUser.state || 'Lagos',
      city: city.trim() || currentUser.city || 'Lagos',
      addressOrArea: area.trim() || city.trim() || currentUser.city,
      bedrooms: Math.max(0, Number(bedrooms)),
      bathrooms: Math.max(0, Number(bathrooms)),
      maxGuests: Math.max(1, Number(maxGuests)),
      facilities,
      dailyPrice: parsedDaily,
      weeklyPrice: parsedWeekly > 0 ? parsedWeekly : undefined,
      monthlyPrice: parsedMonthly > 0 ? parsedMonthly : undefined,
      yearlyPrice: parsedYearly > 0 ? parsedYearly : undefined,
      cleaningFee: Math.max(0, Number(cleaningFee) || 0),
      securityDeposit: Math.max(0, Number(securityDeposit) || 0),
      payAtPropertyAvailable: payAtProperty,
      onlinePaymentAvailable: true,
      instantBooking,
      images: finalImages,
      videoUrl: videoUrl || undefined,
      videoThumbnail: videoThumbnail || undefined,
      youtubeUrl: youtubeUrl.trim() || undefined,
      hostPhone: contactPhone.trim() || currentUser.phone,
      hostEmail: contactEmail.trim() || currentUser.email,
      houseRules: houseRules.trim(),
      cancellationPolicy: cancellationPolicy.trim(),
      checkInTime: checkInTime.trim(),
      checkOutTime: checkOutTime.trim(),
      minStayDays: Math.max(1, Number(minStayDays)),
      maxStayDays: Math.max(1, Number(maxStayDays))
    };

    if (editingId) {
      updateStay(editingId, payload);
    } else {
      addStay({
        ...payload,
        hostId: currentUser.id,
        hostName: currentUser.name,
        hostVerified: currentUser.isVerified,
        blockedDates: [],
        isPaused: false
      });
    }
    resetForm();
  };

  const handleToggleBlockDate = (stay: StayListing, dateStr: string) => {
    const booked = getBookedDatesForStay(stay.id);
    if (booked.includes(dateStr)) return; // never unblock/override an active guest reservation
    const current = stay.blockedDates || [];
    const next = current.includes(dateStr)
      ? current.filter((d) => d !== dateStr)
      : [...current, dateStr].sort();
    updateStay(stay.id, { blockedDates: next });
  };

  const customAddedFacilities = facilities.filter(
    (f) => !STANDARD_ACCOMMODATION_FACILITIES.includes(f)
  );

  return (
    <div className="space-y-6 text-xs">
      {/* Earnings & Applicable Charges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">My Properties</span>
          <p className="text-lg font-black text-emerald-600 mt-1">{myStays.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Pending Requests</span>
          <p className="text-lg font-black text-amber-600 mt-1">{myBookings.filter((b) => b.status === 'Pending').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5 text-emerald-600" /> Gross / Net Earnings
          </span>
          <p className="text-lg font-black text-emerald-600 tabular-nums mt-1">₦{netEarnings.toLocaleString()}</p>
          <p className="text-[10px] text-slate-500">Gross: ₦{grossEarnings.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Applicable Charges</span>
          <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">₦{applicableCharges.toLocaleString()}</p>
          <p className="text-[10px] text-slate-500">Across {myBookings.length} booking(s)</p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Accommodation Host Dashboard</h2>
          <p className="text-[11px] text-slate-500">
            For property owners, landlords, property managers &amp; accommodation agents. Manage listings, facilities, videos, availability calendars &amp; reservations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" /> Upload Property
        </button>
      </div>

      {/* Add/Edit Property Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-emerald-300 dark:border-emerald-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm">{editingId ? 'Edit Property Listing' : 'Upload New Accommodation / Property'}</h3>
            <button type="button" onClick={resetForm} className="text-[11px] text-slate-500 hover:underline">Close</button>
          </div>

          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Property Name *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Executive 2-Bedroom Serviced Short-Let in Lekki" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Property Type *</label>
              <select value={stayType} onChange={(e) => setStayType(e.target.value as StayType)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                {STAY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Listing As</label>
              <select value={ownerRole} onChange={(e) => setOwnerRole(e.target.value as StayOwnerRole)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                {STAY_OWNER_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Contact Phone *</label>
              <input type="tel" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+234..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Contact Email *</label>
              <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="host@example.com" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>

          {/* Location (Admin-managed datalists) */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Location Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Country</label>
                <input list="gbm-loc-countries" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Nigeria" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <datalist id="gbm-loc-countries">
                  {locations.countries.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">State *</label>
                <input list="gbm-loc-states" required value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="Lagos" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <datalist id="gbm-loc-states">
                  {locations.states.map((s) => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">City *</label>
                <input list="gbm-loc-cities" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Owerri / Lagos / Abuja" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <datalist id="gbm-loc-cities">
                  {locations.cities.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Full Address / Neighbourhood *</label>
                <input list="gbm-loc-neighbourhoods" required value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Lekki Phase 1" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <datalist id="gbm-loc-neighbourhoods">
                  {locations.neighbourhoods.map((n) => <option key={n} value={n} />)}
                </datalist>
              </div>
            </div>
          </div>

          {/* Capacity & Stay Rules */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Bedrooms</label>
              <input type="number" min={0} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Bathrooms</label>
              <input type="number" min={0} value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Max Guests</label>
              <input type="number" min={1} value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Min Stay (days)</label>
              <input type="number" min={1} value={minStayDays} onChange={(e) => setMinStayDays(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Max Stay (days)</label>
              <input type="number" min={1} value={maxStayDays} onChange={(e) => setMaxStayDays(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Check-in</label>
                <input type="text" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Check-out</label>
                <input type="text" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]" />
              </div>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Pricing &amp; Refundable Fees (₦)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Daily Price {!isAnnualStayType(stayType) && '*'}</label>
                <input type="number" min={0} value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} placeholder="e.g. 65000" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Weekly Price</label>
                <input type="number" min={0} value={weeklyPrice} onChange={(e) => setWeeklyPrice(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Monthly Price</label>
                <input type="number" min={0} value={monthlyPrice} onChange={(e) => setMonthlyPrice(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Yearly Price {isAnnualStayType(stayType) && '*'}</label>
                <input type="number" min={0} value={yearlyPrice} onChange={(e) => setYearlyPrice(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Cleaning Fee</label>
                <input type="number" min={0} value={cleaningFee} onChange={(e) => setCleaningFee(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Security Deposit</label>
                <input type="number" min={0} value={securityDeposit} onChange={(e) => setSecurityDeposit(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
            </div>
          </div>

          {/* Facilities Checklist + Custom Facility */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Accommodation Facilities</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STANDARD_ACCOMMODATION_FACILITIES.map((fac) => {
                const active = facilities.includes(fac);
                return (
                  <label
                    key={fac}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border cursor-pointer text-[11px] font-medium transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleFacility(fac)}
                      className="accent-emerald-600"
                    />
                    <span className="truncate">{fac}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                value={customFacility}
                onChange={(e) => setCustomFacility(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomFacility();
                  }
                }}
                placeholder="Add additional facility (e.g. PS5 Gaming Console, Rooftop Lounge)"
                className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
              />
              <button
                type="button"
                onClick={handleAddCustomFacility}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold text-[11px]"
              >
                + Add Facility
              </button>
              {customAddedFacilities.map((cf) => (
                <button
                  key={cf}
                  type="button"
                  onClick={() => toggleFacility(cf)}
                  className="px-2 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold"
                  title="Click to remove"
                >
                  {cf} ×
                </button>
              ))}
            </div>
          </div>

          {/* Description, Rules, Cancellation */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Property Description</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Highlight layout, neighbourhood, comfort & landmarks..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">House Rules &amp; Property Policies</label>
              <textarea rows={3} value={houseRules} onChange={(e) => setHouseRules(e.target.value)} placeholder="Smoking policy, parties, pets, quiet hours..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Cancellation Policy</label>
              <textarea rows={3} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} placeholder="Refund and cancellation notice terms..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>

          {/* Booking Toggles */}
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={payAtProperty} onChange={(e) => setPayAtProperty(e.target.checked)} className="accent-emerald-600" />
              <span className="font-semibold">Allow &ldquo;Pay at Property&rdquo; reservations</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={instantBooking} onChange={(e) => setInstantBooking(e.target.checked)} className="accent-emerald-600" />
              <span className="font-semibold inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Enable Instant Booking
              </span>
            </label>
          </div>

          {/* Photo guidance & Media uploader */}
          <div className="space-y-2">
            <p className="text-[11px] text-slate-500">
              Recommended photos: <strong>{PROPERTY_PHOTO_AREAS.join(' · ')}</strong>
            </p>
            <MediaUploadField
              images={images}
              onChangeImages={setImages}
              videoUrl={videoUrl}
              onChangeVideoUrl={setVideoUrl}
              videoThumbnail={videoThumbnail}
              onChangeVideoThumbnail={setVideoThumbnail}
              youtubeUrl={youtubeUrl}
              onChangeYoutubeUrl={setYoutubeUrl}
              maxImages={12}
              videoLabel="Short Property Video (strict max 60 seconds)"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
              {editingId ? 'Save Changes' : 'Publish Property'}
            </button>
          </div>
        </form>
      )}

      {/* Property Cards + Interactive Availability Calendar */}
      <div className="space-y-4">
        {myStays.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
            No properties listed yet. Upload your first short-let, apartment, room, B&amp;B, duplex, or commercial rental.
          </div>
        ) : (
          myStays.map((st) => {
            const bookedDates = getBookedDatesForStay(st.id);
            const blockedDates = st.blockedDates || [];
            const isCalendarOpen = openCalendarId === st.id;
            const isAnnual = isAnnualStayType(st.stayType);
            return (
              <div key={st.id} className={`bg-white dark:bg-slate-900 p-5 rounded-2xl border ${st.isPaused ? 'border-amber-300 opacity-80' : 'border-slate-200 dark:border-slate-800'} space-y-3`}>
                <div className="flex flex-col sm:flex-row gap-3 justify-between">
                  <div className="flex gap-3">
                    <img src={st.images[0]} alt={st.title} className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-100" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-bold text-slate-900 dark:text-white">{st.title}</h4>
                        {st.instantBooking && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">Instant Book</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {STAY_TYPE_LABEL_MAP[st.stayType] || st.stayType.replace(/_/g, ' ')} · {st.ownerRole || 'Property Owner'} · {st.addressOrArea}, {st.city}, {st.state}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {st.bedrooms} bed · {st.bathrooms} bath · Max {st.maxGuests} guests · Min {st.minStayDays}d / Max {st.maxStayDays || 30}d
                      </p>
                      <p className="font-extrabold text-emerald-600 tabular-nums">
                        {isAnnual && st.yearlyPrice
                          ? `₦${st.yearlyPrice.toLocaleString()} / year`
                          : `₦${st.dailyPrice.toLocaleString()} / night`}
                        {st.weeklyPrice ? ` · ₦${st.weeklyPrice.toLocaleString()}/wk` : ''}
                        {st.monthlyPrice ? ` · ₦${st.monthlyPrice.toLocaleString()}/mo` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 self-start">
                    <button type="button" onClick={() => setOpenCalendarId(isCalendarOpen ? null : st.id)} className="px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {isCalendarOpen ? 'Hide Calendar' : 'Calendar'}
                    </button>
                    <button type="button" onClick={() => openEdit(st)} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold inline-flex items-center gap-1"><Edit3 className="w-3 h-3" /> Edit</button>
                    <button type="button" onClick={() => updateStay(st.id, { isPaused: !st.isPaused })} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold inline-flex items-center gap-1">
                      {st.isPaused ? <PlayCircle className="w-3 h-3 text-emerald-600" /> : <PauseCircle className="w-3 h-3 text-amber-600" />}
                      {st.isPaused ? 'Resume' : 'Pause'}
                    </button>
                    <button type="button" onClick={() => onSponsor({ type: 'stay', id: st.id, title: st.title })} className={`px-2.5 py-1 rounded text-[10px] font-bold inline-flex items-center gap-1 ${st.isSponsored ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                      <Sparkles className="w-3 h-3" /> {st.isSponsored ? 'Sponsored' : 'Sponsor'}
                    </button>
                    <button type="button" onClick={() => deleteStay(st.id)} className="px-2.5 py-1 rounded text-red-600 hover:bg-red-50 text-[10px] font-bold inline-flex items-center gap-1"><Trash2 className="w-3 h-3" /> Delete</button>
                  </div>
                </div>

                {/* Availability Calendar Summary / Full Grid */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      Availability Calendar — {bookedDates.length} locked night(s) · {blockedDates.length} blocked day(s)
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenCalendarId(isCalendarOpen ? null : st.id)}
                      className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                      {isCalendarOpen ? 'Collapse calendar' : 'Manage dates on calendar'}
                    </button>
                  </div>

                  {isCalendarOpen && (
                    <AvailabilityCalendar
                      bookedDates={bookedDates}
                      blockedDates={blockedDates}
                      onToggleBlockDate={(d) => handleToggleBlockDate(st, d)}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Reservations */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="font-extrabold text-sm">Reservation Requests &amp; Booking Records ({myBookings.length})</h3>
        {myBookings.length === 0 ? (
          <p className="text-[11px] text-slate-500">No reservation requests yet.</p>
        ) : (
          <div className="space-y-3">
            {myBookings.map((b) => (
              <div key={b.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{b.stayTitle}</p>
                  <p className="text-[11px] text-slate-500">
                    Guest: {b.guestName} ({b.guestPhone}) · {b.checkInDate} → {b.checkOutDate} · {b.guests} guest(s)
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Subtotal: ₦{b.subtotal.toLocaleString()}
                    {b.cleaningFee ? ` · Cleaning: ₦${b.cleaningFee.toLocaleString()}` : ''}
                    {b.securityDeposit ? ` · Deposit: ₦${b.securityDeposit.toLocaleString()}` : ''}
                    {` · Charges: ₦${b.commissionAmount.toLocaleString()} (${b.commissionRate}%) · Method: ${b.paymentMethod.replace(/_/g, ' ')} · Status: `}
                    <strong>{b.status}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {b.status === 'Pending' && (
                    <>
                      <button type="button" onClick={() => updateStayBooking(b.id, { status: 'Approved' })} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Approve</button>
                      <button type="button" onClick={() => updateStayBooking(b.id, { status: 'Rejected' })} className="px-3 py-1 rounded-lg border border-red-300 text-red-600 font-bold text-[11px] inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Reject (Release Dates)</button>
                    </>
                  )}
                  {b.status === 'Approved' && (
                    <button type="button" onClick={() => updateStayBooking(b.id, { status: 'Completed' })} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px]">Mark Completed</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enquiries & Reviews with Reply */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-blue-600" /> Guest Enquiries ({myEnquiries.length})</h4>
          {myEnquiries.length === 0 ? <p className="text-[11px] text-slate-500">No guest enquiries yet.</p> : myEnquiries.map((m) => (
            <div key={m.id} className="py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <p className="font-bold">{m.senderName}</p>
              <p className="text-[11px] text-slate-500">{m.message}</p>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h4 className="font-bold flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500" /> Property Reviews ({myReviews.length})</h4>
          {myReviews.length === 0 ? <p className="text-[11px] text-slate-500">No property reviews yet.</p> : myReviews.map((r) => (
            <div key={r.id} className="pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 space-y-1.5">
              <p className="font-bold">{r.authorName} · {r.rating}★</p>
              <p className="text-[11px] text-slate-500">{r.comment}</p>
              {r.hostReply ? (
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 pl-2 border-l-2 border-emerald-500">
                  <strong>Your Reply:</strong> {r.hostReply}
                </p>
              ) : (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Reply to guest review..."
                    value={replyDrafts[r.id] || ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                    className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const txt = replyDrafts[r.id];
                      if (!txt?.trim()) return;
                      replyToReview(r.id, txt);
                      setReplyDrafts((prev) => ({ ...prev, [r.id]: '' }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px]"
                  >
                    Reply
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
