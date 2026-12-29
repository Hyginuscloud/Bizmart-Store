import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  PauseCircle,
  PlayCircle,
  Trash2,
  Sparkles,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Star,
  Receipt
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { ServiceCategory, ServiceListing } from '../../types/marketplace';
import { MediaUploadField } from './MediaUploadField';

interface ServiceProviderTabProps {
  onSponsor: (target: { type: 'service'; id: string; title: string }) => void;
}

export const ServiceProviderTab: React.FC<ServiceProviderTabProps> = ({ onSponsor }) => {
  const {
    currentUser,
    services,
    addService,
    updateService,
    deleteService,
    serviceBookings,
    updateServiceBooking,
    directMessages,
    reviews
  } = useMarketplace();

  if (!currentUser) return null;

  const myServices = services.filter((s) => s.providerId === currentUser.id);
  const myServiceIds = new Set(myServices.map((s) => s.id));
  const myBookings = serviceBookings.filter((b) => b.providerId === currentUser.id);
  const completedBookings = myBookings.filter((b) => b.status === 'Completed');
  const myEnquiries = directMessages.filter(
    (m) => m.receiverId === currentUser.id && m.itemContext?.type === 'service'
  );
  const myReviews = reviews.filter(
    (r) =>
      (r.targetOwnerId === currentUser.id && r.targetType === 'service') ||
      (r.targetId && myServiceIds.has(r.targetId))
  );

  // Add/Edit Service Form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('Satellite & TV Installation');
  const [price, setPrice] = useState('');
  const [coverage, setCoverage] = useState('Lagos & surrounding areas');
  const [availability, setAvailability] = useState<ServiceListing['availability']>('Available Today');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  // Quotation response inputs
  const [quoteInputs, setQuoteInputs] = useState<Record<string, { amount: string; note: string }>>({});

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Satellite & TV Installation');
    setPrice('');
    setCoverage('Lagos & surrounding areas');
    setAvailability('Available Today');
    setDescription('');
    setImages([]);
    setVideoUrl('');
    setYoutubeUrl('');
    setShowForm(false);
  };

  const openEdit = (s: ServiceListing) => {
    setEditingId(s.id);
    setTitle(s.title);
    setCategory(s.category);
    setPrice(String(s.startingPrice));
    setCoverage(s.serviceCoverage);
    setAvailability(s.availability);
    setDescription(s.description);
    setImages(s.images || []);
    setVideoUrl(s.videoUrl || '');
    setYoutubeUrl(s.youtubeUrl || '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price) return;
    const finalImages =
      images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80'];

    if (editingId) {
      updateService(editingId, {
        title: title.trim(),
        category,
        subcategory: category,
        startingPrice: Number(price),
        serviceCoverage: coverage.trim(),
        availability,
        description: description.trim(),
        images: finalImages,
        videoUrl: videoUrl || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        isSatelliteSpecialist: category === 'Satellite & TV Installation'
      });
    } else {
      addService({
        title: title.trim(),
        category,
        subcategory: category,
        providerId: currentUser.id,
        providerName: currentUser.name,
        providerPhone: currentUser.phone,
        providerEmail: currentUser.email,
        providerAvatar: currentUser.avatar,
        experienceYears: 5,
        startingPrice: Number(price),
        currency: 'NGN',
        location: `${currentUser.city}, ${currentUser.state}`,
        state: currentUser.state,
        city: currentUser.city,
        serviceCoverage: coverage.trim(),
        description: description.trim() || 'Professional certified technician & artisan service.',
        images: finalImages,
        videoUrl: videoUrl || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        isSatelliteSpecialist: category === 'Satellite & TV Installation',
        availability,
        isPaused: false
      });
    }
    resetForm();
  };

  const sendQuote = (bookingId: string, basePrice: number) => {
    const q = quoteInputs[bookingId];
    const amt = Number(q?.amount) || basePrice;
    updateServiceBooking(bookingId, {
      status: 'Quoted',
      quoteAmount: amt,
      quoteResponse: q?.note?.trim() || 'Quotation sent by service provider.'
    });
  };

  return (
    <div className="space-y-6 text-xs">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Service Listings</span>
          <p className="text-lg font-black text-purple-600 mt-1">{myServices.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Pending Bookings</span>
          <p className="text-lg font-black text-amber-600 mt-1">{myBookings.filter((b) => b.status === 'Pending').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Completed Services</span>
          <p className="text-lg font-black text-emerald-600 mt-1">{completedBookings.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Service Revenue</span>
          <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">
            ₦{myBookings.filter((b) => ['Accepted', 'Completed'].includes(b.status)).reduce((s, b) => s + (b.quoteAmount || b.basePrice), 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Service Provider Dashboard</h2>
          <p className="text-[11px] text-slate-500">Manage service listings, work pictures, 60s videos, availability, quotations, and bookings.</p>
        </div>
        <button
          type="button"
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" /> Create Service Listing
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-purple-300 dark:border-purple-800 space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            {editingId ? 'Edit Service Listing' : 'Create New Service'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Service title *" className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <select value={category} onChange={(e) => setCategory(e.target.value as ServiceCategory)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="Satellite & TV Installation">Satellite &amp; TV Installation</option>
              <option value="Repairs & Maintenance">Repairs &amp; Maintenance</option>
              <option value="Construction & Improvement">Construction &amp; Improvement</option>
              <option value="Food, Catering & Bakery">Food, Catering &amp; Bakery</option>
              <option value="Beauty & Lifestyle">Beauty &amp; Lifestyle</option>
              <option value="Digital & Professional Services">Digital &amp; Professional Services</option>
              <option value="Cleaning & Domestic Services">Cleaning &amp; Domestic Services</option>
              <option value="Custom User Services">Custom User Services</option>
            </select>
            <input type="number" required min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Starting Price (₦) *" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <select value={availability} onChange={(e) => setAvailability(e.target.value as ServiceListing['availability'])} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="Available Today">Available Today</option>
              <option value="Mon - Sat">Mon - Sat</option>
              <option value="24/7 On-Call">24/7 On-Call</option>
            </select>
            <input type="text" value={coverage} onChange={(e) => setCoverage(e.target.value)} placeholder="Coverage Areas" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your service scope and experience..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <MediaUploadField
            images={images}
            onChangeImages={setImages}
            videoUrl={videoUrl}
            onChangeVideoUrl={setVideoUrl}
            youtubeUrl={youtubeUrl}
            onChangeYoutubeUrl={setYoutubeUrl}
            videoLabel="Work Showcase Video (max 60 seconds)"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold">
              {editingId ? 'Save Changes' : 'Publish Service'}
            </button>
          </div>
        </form>
      )}

      {/* Services List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myServices.length === 0 ? (
          <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
            No services listed yet. Create your first service listing above.
          </div>
        ) : (
          myServices.map((s) => (
            <div key={s.id} className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border ${s.isPaused ? 'border-amber-300 opacity-80' : 'border-slate-200 dark:border-slate-800'} flex gap-3`}>
              <img src={s.images[0]} alt={s.title} className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-100" />
              <div className="flex-1 min-w-0 space-y-1">
                <h4 className="font-bold text-slate-900 dark:text-white truncate">{s.title}</h4>
                <p className="text-[11px] text-slate-500">{s.availability} · From ₦{s.startingPrice.toLocaleString()}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button type="button" onClick={() => openEdit(s)} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold inline-flex items-center gap-1"><Edit3 className="w-3 h-3" /> Edit</button>
                  <button type="button" onClick={() => updateService(s.id, { isPaused: !s.isPaused })} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold inline-flex items-center gap-1">
                    {s.isPaused ? <PlayCircle className="w-3 h-3 text-emerald-600" /> : <PauseCircle className="w-3 h-3 text-amber-600" />}
                    {s.isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button type="button" onClick={() => onSponsor({ type: 'service', id: s.id, title: s.title })} className={`px-2 py-1 rounded text-[10px] font-bold inline-flex items-center gap-1 ${s.isSponsored ? 'bg-amber-100 text-amber-800' : 'bg-purple-50 text-purple-700'}`}>
                    <Sparkles className="w-3 h-3" /> {s.isSponsored ? 'Advertised' : 'Promote'}
                  </button>
                  <button type="button" onClick={() => deleteService(s.id)} className="px-2 py-1 rounded text-red-600 hover:bg-red-50 text-[10px] font-bold inline-flex items-center gap-1"><Trash2 className="w-3 h-3" /> Delete</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bookings & Quotations Management */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Receipt className="w-4 h-4 text-purple-600" /> Service Bookings &amp; Quotations ({myBookings.length})
        </h3>
        {myBookings.length === 0 ? (
          <p className="text-[11px] text-slate-500">No service bookings or quotation requests yet.</p>
        ) : (
          <div className="space-y-3">
            {myBookings.map((b) => (
              <div key={b.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{b.serviceTitle}</p>
                    <p className="text-[11px] text-slate-500">Client: {b.customerName} ({b.customerPhone}) · Date: {b.requestedDate}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{b.notes}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-purple-600 tabular-nums">₦{(b.quoteAmount || b.totalAmount).toLocaleString()}</span>
                    <p className="text-[10px] font-bold text-slate-500">{b.status}</p>
                  </div>
                </div>

                {b.status === 'Pending' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="number"
                      placeholder={`Quote ₦ (default ${b.basePrice})`}
                      value={quoteInputs[b.id]?.amount || ''}
                      onChange={(e) => setQuoteInputs((prev) => ({ ...prev, [b.id]: { ...prev[b.id], amount: e.target.value, note: prev[b.id]?.note || '' } }))}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder="Quote response note..."
                      value={quoteInputs[b.id]?.note || ''}
                      onChange={(e) => setQuoteInputs((prev) => ({ ...prev, [b.id]: { ...prev[b.id], amount: prev[b.id]?.amount || '', note: e.target.value } }))}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-[11px]"
                    />
                    <button type="button" onClick={() => sendQuote(b.id, b.basePrice)} className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-bold text-[11px]">
                      Send Quote
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {b.status !== 'Accepted' && b.status !== 'Completed' && b.status !== 'Rejected' && (
                    <button type="button" onClick={() => updateServiceBooking(b.id, { status: 'Accepted' })} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                    </button>
                  )}
                  {b.status === 'Accepted' && (
                    <button type="button" onClick={() => updateServiceBooking(b.id, { status: 'Completed' })} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                    </button>
                  )}
                  {b.status !== 'Completed' && b.status !== 'Rejected' && (
                    <button type="button" onClick={() => updateServiceBooking(b.id, { status: 'Rejected' })} className="px-3 py-1 rounded-lg border border-red-300 text-red-600 font-bold text-[11px] inline-flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enquiries & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-blue-600" /> Enquiries ({myEnquiries.length})</h4>
          {myEnquiries.length === 0 ? <p className="text-[11px] text-slate-500">No service enquiries yet.</p> : myEnquiries.map((m) => (
            <div key={m.id} className="py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <p className="font-bold">{m.senderName}</p>
              <p className="text-[11px] text-slate-500">{m.message}</p>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500" /> Service Reviews ({myReviews.length})</h4>
          {myReviews.length === 0 ? <p className="text-[11px] text-slate-500">No service reviews yet.</p> : myReviews.map((r) => (
            <div key={r.id} className="py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <p className="font-bold">{r.authorName} · {r.rating}★</p>
              <p className="text-[11px] text-slate-500">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
