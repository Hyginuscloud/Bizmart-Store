import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Star,
  ShieldCheck,
  ShoppingBag,
  MessageSquare,
  Mail,
  Phone,
  Tv,
  Check,
  Video,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Lock
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Product,
  ServiceListing,
  StayListing,
  RealEstateListing,
  RideListing,
  Review,
  AccommodationBooking
} from '../types/marketplace';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import { STAY_TYPE_LABEL_MAP, isAnnualStayType } from '../data/stayOptions';

/**
 * Convert standard YouTube links (watch?v=, youtu.be/, shorts/, embed/) to embeddable iframe URL.
 */
const getYouTubeEmbedUrl = (url?: string): string | null => {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}?rel=0`;
    }
  }
  return null;
};

/**
 * Inline media gallery with thumbnail strip, optional inline video player (YouTube + direct MP4/WebM),
 * and click-to-zoom lightbox so unregistered visitors can view all pictures and watch product videos.
 */
const ListingMediaGallery: React.FC<{
  images: string[];
  title: string;
  videoUrl?: string;
  videoThumbnail?: string;
  youtubeUrl?: string;
  badgeLeft?: React.ReactNode;
  badgeRight?: React.ReactNode;
  badgeBottomLeft?: React.ReactNode;
  isSponsored?: boolean;
}> = ({ images, title, videoUrl, videoThumbnail, youtubeUrl, badgeLeft, badgeRight, badgeBottomLeft, isSponsored }) => {
  const safeImages = images && images.length > 0 ? images : ['/pwa-192x192.png'];
  const [activeIdx, setActiveIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setShowVideo(false);
    setLightboxOpen(false);
  }, [title]);

  const ytEmbed = getYouTubeEmbedUrl(youtubeUrl);
  const hasVideo = Boolean(videoUrl || ytEmbed || youtubeUrl);

  return (
    <div className="space-y-2.5">
      <div className="aspect-16/9 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative group">
        {showVideo && (videoUrl || ytEmbed) ? (
          ytEmbed && !videoUrl ? (
            <iframe
              src={ytEmbed}
              title={`${title} video demonstration`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={videoUrl}
              poster={videoThumbnail || safeImages[0]}
              controls
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          )
        ) : (
          <>
            <img
              src={safeImages[activeIdx] || safeImages[0]}
              alt={title}
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full object-cover cursor-zoom-in"
            />
            {badgeLeft && <div className="absolute top-3 left-3">{badgeLeft}</div>}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              {isSponsored && (
                <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-amber-500 text-white shadow flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Sponsored
                </span>
              )}
              {badgeRight}
            </div>
            {badgeBottomLeft && <div className="absolute bottom-3 left-3">{badgeBottomLeft}</div>}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-3 right-3 p-2 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition"
              title="Zoom image"
              aria-label="Zoom image"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails & Inline Video Toggle */}
      {(safeImages.length > 1 || hasVideo) && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {safeImages.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setActiveIdx(i);
                setShowVideo(false);
              }}
              className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                !showVideo && activeIdx === i
                  ? 'border-orange-500'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`${title} ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}

          {(videoUrl || ytEmbed) && (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              className={`h-12 px-3 rounded-lg shrink-0 border-2 text-[11px] font-bold flex items-center gap-1.5 transition ${
                showVideo
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 hover:bg-red-100'
              }`}
            >
              <Video className="w-3.5 h-3.5" /> Watch Video
            </button>
          )}

          {youtubeUrl && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="h-12 px-3 rounded-lg shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 hover:bg-slate-100 transition"
            >
              YouTube <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Close fullscreen preview"
          >
            <X className="w-6 h-6" />
          </button>
          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev - 1 + safeImages.length) % safeImages.length);
                }}
                className="absolute left-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev + 1) % safeImages.length);
                }}
                className="absolute right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <img
            src={safeImages[activeIdx] || safeImages[0]}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
};

/**
 * Public reviews section inside listing detail modals.
 * Guests can read all reviews freely; submitting a verified review requires login.
 */
const ListingReviewsBlock: React.FC<{
  targetType: Review['targetType'];
  targetId: string;
  targetTitle: string;
  targetOwnerId?: string;
  onRequireAuth?: () => void;
}> = ({ targetType, targetId, targetTitle, targetOwnerId, onRequireAuth }) => {
  const { reviews, addReview, currentUser } = useMarketplace();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [justPosted, setJustPosted] = useState(false);

  const exactReviews = reviews.filter(
    (r) => r.targetType === targetType && r.targetId === targetId
  );
  const displayedReviews =
    exactReviews.length > 0
      ? exactReviews
      : reviews.filter((r) => r.targetType === targetType).slice(0, 2);

  const handleOpenForm = () => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    setJustPosted(false);
    setShowForm((prev) => !prev);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || comment.trim().length < 6) return;
    addReview({
      targetType,
      targetId,
      targetTitle,
      targetOwnerId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.roles.includes('seller') ? 'Verified Member' : 'Shopper',
      authorLocation: `${currentUser.city}, ${currentUser.state}`,
      rating,
      comment: comment.trim(),
      isVerifiedPurchase: true
    });
    setComment('');
    setRating(5);
    setShowForm(false);
    setJustPosted(true);
  };

  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          Public Reviews ({displayedReviews.length})
        </h4>
        <button
          type="button"
          onClick={handleOpenForm}
          className="text-[11px] font-bold text-orange-600 dark:text-orange-400 hover:underline inline-flex items-center gap-1"
        >
          {!currentUser && <Lock className="w-3 h-3" />}
          {currentUser ? 'Write a Review' : 'Sign In to Review'}
        </button>
      </div>

      {justPosted && (
        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
          Thank you! Your verified review has been published.
        </div>
      )}

      {showForm && currentUser && (
        <form onSubmit={handleSubmit} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRating(s)} aria-label={`Rate ${s} stars`}>
                <Star className={`w-4 h-4 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            required
            minLength={6}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your honest experience..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-none"
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px]"
          >
            Submit Verified Review
          </button>
        </form>
      )}

      {displayedReviews.length === 0 ? (
        <p className="text-[11px] text-slate-500">No public reviews yet for this listing.</p>
      ) : (
        <div className="space-y-2">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 text-[11px] space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                    />
                  ))}
                  <span className="font-bold text-slate-800 dark:text-slate-200 ml-1">{rev.authorName}</span>
                </div>
                {rev.isVerifiedPurchase && (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
              <p className="text-[10px] text-slate-400">{rev.authorLocation} · {rev.createdAt}</p>
              {rev.hostReply && (
                <div className="mt-2 ml-3 pl-3 border-l-2 border-emerald-500 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Owner Reply: </span>
                  {rev.hostReply}
                  {rev.hostRepliedAt && <span className="text-[10px] text-slate-400 ml-1">({rev.hostRepliedAt})</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 1. PRODUCT DETAIL MODAL
export const ProductDetailModal: React.FC<{
  product: Product | null;
  onClose: () => void;
  onStartChat: (targetUser: any, itemContext?: any) => void;
  onStartEmail: (targetInfo: any) => void;
  onRequireAuth?: () => void;
}> = ({ product, onClose, onStartChat, onStartEmail, onRequireAuth }) => {
  const { addToCart, currentUser } = useMarketplace();

  if (!product) return null;

  const handleBuy = () => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    addToCart(product, 1);
    onClose();
  };

  const handleChat = () => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    onStartChat(
      { id: product.sellerId, name: product.sellerName, role: 'Seller' },
      { type: 'product', id: product.id, title: product.title, price: product.price, image: product.images[0] }
    );
    onClose();
  };

  const handleEmail = () => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    onStartEmail({
      id: product.id,
      type: 'product',
      title: product.title,
      recipientName: product.sellerName,
      recipientRole: 'Seller'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
            {product.category} · {product.subcategory}
          </span>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <ListingMediaGallery
            images={product.images}
            title={product.title}
            videoUrl={product.videoUrl}
            videoThumbnail={product.videoThumbnail}
            youtubeUrl={product.youtubeUrl}
            isSponsored={product.isSponsored}
            badgeLeft={
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-900/90 text-white backdrop-blur-sm">
                {product.condition}
              </span>
            }
          />

          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {product.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {product.location}, {product.city}
              </span>
              <span>·</span>
              <span>Qty: {product.stock}</span>
              <span>·</span>
              <span>Published: {product.createdAt}</span>
              {product.renewedAt && product.renewedAt !== product.createdAt && (
                <>
                  <span>·</span>
                  <span>Renewed: {product.renewedAt}</span>
                </>
              )}
            </div>
            <div className="text-2xl font-black text-orange-600 dark:text-orange-400 mt-2 tabular-nums">
              {product.currency === 'USD' ? '$' : product.currency === 'GBP' ? '£' : product.currency === 'EUR' ? '€' : product.currency === 'GHS' ? '₵' : product.currency === 'KES' ? 'KSh ' : '₦'}
              {product.price.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400 ml-1.5">{product.currency || 'NGN'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Brand</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{product.brand || 'Unbranded'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Condition</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{product.condition}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Delivery</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {product.isDigital ? 'Instant Download' : product.deliveryAvailable ? 'Available' : 'Pickup Only'}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Shipping Charge</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                {product.shippingCharge > 0 ? `₦${product.shippingCharge.toLocaleString()}` : 'Free / ₦0'}
              </span>
            </div>
          </div>

          {(product.isDigital || product.category === 'Selling digital products') && (
            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  Instant Digital Product Download
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-200/60 dark:bg-indigo-900 text-indigo-900 dark:text-indigo-200 text-[10px] font-bold">
                  {product.fileFormat || 'Digital Files / ZIP'}
                </span>
              </div>
              <p className="text-[11px] text-indigo-800 dark:text-indigo-300">
                0 shipping charge. Instant download link and verified license keys provided immediately upon checkout under neutral PayScrow Escrow guarantee.
              </p>
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-900 dark:text-emerald-200">Protected by PayScrow Escrow</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                Your payment remains locked safely in escrow until you inspect and accept this product.
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Description</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {product.specifications && (
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Specifications</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700">
                {product.specifications}
              </p>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <p className="font-bold text-slate-800 dark:text-slate-200">Seller Information</p>
            <p className="text-slate-600 dark:text-slate-300">
              {product.sellerName} · {product.sellerRating} ★ Rated
              {product.sellerVerified && ' · Verified Seller'}
            </p>
            <p className="text-[11px] text-slate-500">Location: {product.city}, {product.state}, {product.country}</p>
            <p className="text-[11px] text-slate-500">Return Policy: {product.returnPolicy}</p>
          </div>

          <ListingReviewsBlock
            targetType="product"
            targetId={product.id}
            targetTitle={product.title}
            targetOwnerId={product.sellerId}
            onRequireAuth={() => {
              onClose();
              onRequireAuth?.();
            }}
          />
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2">
          <button
            onClick={handleBuy}
            className="flex-1 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition shadow flex items-center justify-center gap-1.5"
          >
            {currentUser ? (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Cart (₦{product.price.toLocaleString()})
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" /> Sign In to Purchase (₦{product.price.toLocaleString()})
              </>
            )}
          </button>
          <button
            onClick={handleChat}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title={currentUser ? 'Chat with Seller' : 'Sign in to Chat with Seller'}
          >
            <MessageSquare className="w-4 h-4 text-blue-600" />
          </button>
          <button
            onClick={handleEmail}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title={currentUser ? 'Email Seller' : 'Sign in to Email Seller'}
          >
            <Mail className="w-4 h-4 text-purple-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. SERVICE DETAIL MODAL (Satellite TV & Repairs)
export const ServiceDetailModal: React.FC<{
  service: ServiceListing | null;
  onClose: () => void;
  onStartChat: (targetUser: any, itemContext?: any) => void;
  onStartEmail: (targetInfo: any) => void;
  onRequireAuth?: () => void;
}> = ({ service, onClose, onStartChat, onStartEmail, onRequireAuth }) => {
  const { settings, currentUser, createServiceBooking } = useMarketplace();
  const [step, setStep] = useState<'details' | 'checkout' | 'booked'>('details');
  const [requestedDate, setRequestedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookingNotes, setBookingNotes] = useState('');

  useEffect(() => {
    setStep('details');
    setBookingNotes('');
  }, [service?.id]);

  if (!service) return null;

  const serviceCommRate = settings.commissionSettings.isCommissionActive
    ? settings.commissionSettings.servicePercent
    : 0;
  const serviceCommAmount = Math.round((service.startingPrice * serviceCommRate) / 100);
  const serviceTotal = service.startingPrice + serviceCommAmount;

  const requireAuthAction = (cb: () => void) => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
            {service.category} · {service.subcategory}
          </span>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <ListingMediaGallery
            images={service.images}
            title={service.title}
            videoUrl={service.videoUrl}
            youtubeUrl={service.youtubeUrl}
            isSponsored={service.isSponsored}
            badgeLeft={
              service.isSatelliteSpecialist ? (
                <span className="px-3 py-1 text-xs font-bold rounded-lg bg-orange-500 text-white shadow-md flex items-center gap-1.5">
                  <Tv className="w-4 h-4" /> DSTV · GOTV · StarTimes Certified
                </span>
              ) : undefined
            }
          />

          <div>
            <div className="flex items-center gap-3">
              <img
                src={service.providerAvatar}
                alt={service.providerName}
                className="w-12 h-12 rounded-full object-cover border-2 border-purple-500"
              />
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{service.providerName}</h3>
                <p className="text-xs text-slate-500">
                  {service.experienceYears} Years Experience · {service.location}
                </p>
              </div>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-3">
              {service.title}
            </h2>
            <div className="text-xl font-black text-purple-600 dark:text-purple-400 mt-2 tabular-nums">
              Starting at ₦{service.startingPrice.toLocaleString()}
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Service Coverage &amp; Details
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{service.description}</p>
            <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold pt-1">
              Coverage Areas: {service.serviceCoverage}
            </p>
          </div>

          {step === 'booked' ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="font-bold">Service booking &amp; payment confirmed! The artisan will contact you shortly.</span>
              </div>
              <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>Service Fee:</span>
                  <span className="tabular-nums font-semibold">₦{service.startingPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Commission ({serviceCommRate}%):</span>
                  <span className="tabular-nums font-semibold">₦{serviceCommAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-950 dark:text-white pt-1">
                  <span>Total Paid:</span>
                  <span className="tabular-nums">₦{serviceTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : step === 'checkout' && currentUser ? (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900 dark:text-white">Service Payment Summary</p>
                <button type="button" onClick={() => setStep('details')} className="text-[11px] text-slate-500 hover:underline">
                  ← Back
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Preferred Service Date</label>
                  <input
                    type="date"
                    value={requestedDate}
                    onChange={(e) => setRequestedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Notes / Request Details</label>
                  <input
                    type="text"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="Location or job details..."
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Service Starting Fee</span>
                  <span className="tabular-nums font-semibold">₦{service.startingPrice.toLocaleString()}</span>
                </div>
                <div className={`flex justify-between font-semibold ${serviceCommRate > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  <span>Platform Commission ({serviceCommRate}%)</span>
                  <span className="tabular-nums">₦{serviceCommAmount.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Total Payable</span>
                  <span className="text-purple-600 dark:text-purple-400 tabular-nums">₦{serviceTotal.toLocaleString()}</span>
                </div>
              </div>
              <button
                onClick={() =>
                  requireAuthAction(() => {
                    if (!currentUser) return;
                    createServiceBooking({
                      serviceId: service.id,
                      serviceTitle: service.title,
                      providerId: service.providerId,
                      providerName: service.providerName,
                      customerId: currentUser.id,
                      customerName: currentUser.name,
                      customerEmail: currentUser.email,
                      customerPhone: currentUser.phone,
                      requestedDate: requestedDate || new Date().toISOString().split('T')[0],
                      notes: bookingNotes.trim() || 'Standard service request',
                      basePrice: service.startingPrice,
                      commissionRate: serviceCommRate,
                      commissionAmount: serviceCommAmount,
                      totalAmount: serviceTotal,
                      status: 'Pending'
                    });
                    setStep('booked');
                  })
                }
                className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold transition"
              >
                Confirm &amp; Pay (₦{serviceTotal.toLocaleString()})
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">Request Quotation or Instant Booking</p>
              <button
                onClick={() => requireAuthAction(() => setStep('checkout'))}
                className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold transition inline-flex items-center justify-center gap-1.5"
              >
                {!currentUser && <Lock className="w-3.5 h-3.5" />}
                {currentUser ? 'Book & Proceed to Payment' : 'Sign In to Book Paid Service'}
              </button>
            </div>
          )}

          <ListingReviewsBlock
            targetType="service"
            targetId={service.id}
            targetTitle={service.title}
            targetOwnerId={service.providerId}
            onRequireAuth={() => {
              onClose();
              onRequireAuth?.();
            }}
          />
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2">
          <button
            onClick={() =>
              requireAuthAction(() => {
                onStartChat(
                  { id: service.providerId, name: service.providerName, avatar: service.providerAvatar, role: 'Service Provider' },
                  { type: 'service', id: service.id, title: service.title, price: service.startingPrice, image: service.images[0] }
                );
                onClose();
              })
            }
            className="flex-1 py-3 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-orange-400" />
            {currentUser ? 'Chat with Technician' : 'Sign In to Chat'}
          </button>
          <button
            onClick={() =>
              requireAuthAction(() => {
                onStartEmail({
                  id: service.id,
                  type: 'service',
                  title: service.title,
                  recipientName: service.providerName,
                  recipientRole: 'Service Provider'
                });
                onClose();
              })
            }
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title={currentUser ? 'Email Provider' : 'Sign in to Email Provider'}
          >
            <Mail className="w-4 h-4 text-purple-600" />
          </button>
          <a
            href={`tel:${service.providerPhone}`}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title="Direct Phone Call"
          >
            <Phone className="w-4 h-4 text-emerald-600" />
          </a>
        </div>
      </div>
    </div>
  );
};

// 3. STAY DETAIL MODAL (Stays & Short-Lets, Yearly Accommodation & Shop Rental)
export const StayDetailModal: React.FC<{
  stay: StayListing | null;
  onClose: () => void;
  onStartChat: (targetUser: any, itemContext?: any) => void;
  onStartEmail: (targetInfo: any) => void;
  onRequireAuth?: () => void;
}> = ({ stay, onClose, onStartChat, onStartEmail, onRequireAuth }) => {
  const { settings, currentUser, createStayBooking, getBookedDatesForStay, isStayDateRangeAvailable } = useMarketplace();
  const [step, setStep] = useState<'details' | 'checkout' | 'reserved'>('details');
  const [payMethod, setPayMethod] = useState<AccommodationBooking['paymentMethod']>('payscrow_escrow');
  const [checkInDate, setCheckInDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [guestsCount, setGuestsCount] = useState(1);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    setStep('details');
    setBookingError('');
    setPayMethod(stay?.payAtPropertyAvailable ? 'pay_at_property' : 'payscrow_escrow');
  }, [stay?.id, stay?.payAtPropertyAvailable]);

  if (!stay) return null;

  const isAnnual = isAnnualStayType(stay.stayType);
  const bookedDates = getBookedDatesForStay(stay.id);
  const blockedDates = stay.blockedDates || [];

  const d1 = new Date(`${checkInDate}T00:00:00`).getTime();
  const d2 = new Date(`${checkOutDate}T00:00:00`).getTime();
  const nights = !isNaN(d1) && !isNaN(d2) && d2 > d1 ? Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) : 1;

  const baseUnitPrice = isAnnual ? stay.yearlyPrice || stay.dailyPrice : stay.dailyPrice;
  const staySubtotal = isAnnual ? baseUnitPrice : baseUnitPrice * nights;
  const cleaningFee = stay.cleaningFee || 0;
  const securityDeposit = stay.securityDeposit || 0;
  const stayCommRate = settings.commissionSettings.isCommissionActive
    ? settings.commissionSettings.accommodationPercent
    : 0;
  const stayCommAmount = Math.round((staySubtotal * stayCommRate) / 100);
  const stayTotal = staySubtotal + cleaningFee + securityDeposit + stayCommAmount;

  const paymentOptions: { id: AccommodationBooking['paymentMethod']; label: string; desc: string; show: boolean }[] = [
    {
      id: 'payscrow_escrow',
      label: 'PayScrow Escrow Guarantee (Recommended)',
      desc: 'Secure direct payment held in neutral escrow until check-in confirmation.',
      show: true
    },
    {
      id: 'paystack_card',
      label: 'Paystack (Debit / Credit Card & USSD)',
      desc: 'Pay directly using Visa, Mastercard, Verve, or USSD via Paystack.',
      show: true
    },
    {
      id: 'bank_transfer',
      label: 'Direct Bank Transfer',
      desc: 'Pay via verified local bank transfer gateway with instant receipt.',
      show: true
    },
    {
      id: 'international_payment',
      label: 'International Payment Provider',
      desc: 'Pay with international cards for diaspora and global guests.',
      show: true
    },
    {
      id: 'pay_at_property',
      label: 'Pay at Property',
      desc: 'Reserve now and pay the host directly upon physical check-in.',
      show: Boolean(stay.payAtPropertyAvailable)
    }
  ];

  const requireAuthAction = (cb: () => void) => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            {STAY_TYPE_LABEL_MAP[stay.stayType] || stay.stayType.replace(/_/g, ' ')}
          </span>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <ListingMediaGallery
            images={stay.images}
            title={stay.title}
            videoUrl={stay.videoUrl}
            videoThumbnail={stay.videoThumbnail}
            youtubeUrl={stay.youtubeUrl}
            isSponsored={stay.isSponsored}
            badgeBottomLeft={
              stay.payAtPropertyAvailable ? (
                <span className="px-3 py-1 text-xs font-bold rounded-lg bg-emerald-600 text-white shadow-md">
                  ✓ Pay at Property Option Available
                </span>
              ) : undefined
            }
          />

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                {stay.addressOrArea}, {stay.city}, {stay.state}, {stay.country}
              </span>
              {stay.instantBooking && (
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                  Instant Booking
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">{stay.title}</h2>
            <div className="flex flex-wrap items-baseline gap-3 mt-2">
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                ₦{baseUnitPrice.toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-500">/ {isAnnual ? 'Year' : 'Night'}</span>
              </div>
              {stay.weeklyPrice ? (
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Weekly: ₦{stay.weeklyPrice.toLocaleString()}</span>
              ) : null}
              {stay.monthlyPrice ? (
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Monthly: ₦{stay.monthlyPrice.toLocaleString()}</span>
              ) : null}
            </div>
          </div>

          {/* Property Quick Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Rooms &amp; Guests</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{stay.bedrooms} bed · {stay.bathrooms} bath · {stay.maxGuests} max</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Stay Duration</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">Min {stay.minStayDays}d / Max {stay.maxStayDays || 30}d</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Check-in / Out</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{stay.checkInTime} / {stay.checkOutTime}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">Additional Fees</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                Clean ₦{cleaningFee.toLocaleString()} · Dep ₦{securityDeposit.toLocaleString()}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{stay.description}</p>

          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Available Facilities</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {stay.facilities.map((f) => (
                <div key={f} className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Availability Calendar */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Availability Calendar</h4>
            <AvailabilityCalendar
              bookedDates={bookedDates}
              blockedDates={blockedDates}
              selectedCheckIn={checkInDate}
              selectedCheckOut={checkOutDate}
              compact
            />
          </div>

          {/* House Rules, Cancellation & Owner Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">House Rules</p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{stay.houseRules}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">Cancellation Policy</p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {stay.cancellationPolicy || 'Free cancellation up to 48 hours before check-in.'}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                {stay.hostName}
                {stay.hostVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
              </p>
              <p className="text-[11px] text-slate-500">
                {stay.ownerRole || 'Property Owner'} · {stay.hostPhone} {stay.hostEmail ? `· ${stay.hostEmail}` : ''}
              </p>
            </div>
            <a
              href={`tel:${stay.hostPhone}`}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] inline-flex items-center gap-1"
            >
              <Phone className="w-3.5 h-3.5" /> Call Host
            </a>
          </div>

          {step === 'reserved' ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold">Reservation Confirmed &amp; Dates Locked!</p>
                  <p className="text-[11px] mt-0.5">
                    {payMethod === 'pay_at_property'
                      ? 'PAY AT PROPERTY confirmed. Check-in details sent and dates reserved to prevent double booking.'
                      : `Direct payment arranged via ${payMethod.replace(/_/g, ' ')}. Selected dates are locked against double bookings.`}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>{isAnnual ? 'Annual Tenancy' : `${nights} night(s) × ₦${baseUnitPrice.toLocaleString()}`}:</span>
                  <span className="tabular-nums font-semibold">₦{staySubtotal.toLocaleString()}</span>
                </div>
                {cleaningFee > 0 && (
                  <div className="flex justify-between">
                    <span>Cleaning Fee:</span>
                    <span className="tabular-nums font-semibold">₦{cleaningFee.toLocaleString()}</span>
                  </div>
                )}
                {securityDeposit > 0 && (
                  <div className="flex justify-between">
                    <span>Security Deposit:</span>
                    <span className="tabular-nums font-semibold">₦{securityDeposit.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Platform Commission ({stayCommRate}%):</span>
                  <span className="tabular-nums font-semibold">₦{stayCommAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-950 dark:text-white pt-1">
                  <span>Total Payable:</span>
                  <span className="tabular-nums">₦{stayTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : step === 'checkout' && currentUser ? (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900 dark:text-white">Reservation Checkout Summary</p>
                <button type="button" onClick={() => setStep('details')} className="text-[11px] text-slate-500 hover:underline">
                  ← Back
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Check-in Date</label>
                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => { setCheckInDate(e.target.value); setBookingError(''); }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Check-out Date</label>
                  <input
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => { setCheckOutDate(e.target.value); setBookingError(''); }}
                    min={checkInDate}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Guests (max {stay.maxGuests})</label>
                  <input
                    type="number"
                    min={1}
                    max={stay.maxGuests || 10}
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Math.min(stay.maxGuests || 10, Math.max(1, Number(e.target.value))))}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              {bookingError && (
                <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 p-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                  {bookingError}
                </p>
              )}
              <div className="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{isAnnual ? 'Annual Tenancy' : `${nights} night(s) × ₦${baseUnitPrice.toLocaleString()}`}</span>
                  <span className="tabular-nums font-semibold">₦{staySubtotal.toLocaleString()}</span>
                </div>
                {cleaningFee > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Cleaning Fee</span>
                    <span className="tabular-nums font-semibold">₦{cleaningFee.toLocaleString()}</span>
                  </div>
                )}
                {securityDeposit > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Security Deposit</span>
                    <span className="tabular-nums font-semibold">₦{securityDeposit.toLocaleString()}</span>
                  </div>
                )}
                <div className={`flex justify-between font-semibold ${stayCommRate > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  <span>Platform Commission ({stayCommRate}%)</span>
                  <span className="tabular-nums">₦{stayCommAmount.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Total Payable</span>
                  <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">₦{stayTotal.toLocaleString()}</span>
                </div>
              </div>
              <button
                onClick={() =>
                  requireAuthAction(() => {
                    if (!currentUser) return;
                    const avail = isStayDateRangeAvailable(stay.id, checkInDate, checkOutDate);
                    if (!avail.available) {
                      setBookingError(avail.reason || 'Selected dates are unavailable.');
                      return;
                    }
                    if (!isAnnual && stay.minStayDays && nights < stay.minStayDays) {
                      setBookingError(`Minimum stay is ${stay.minStayDays} night(s).`);
                      return;
                    }
                    if (!isAnnual && stay.maxStayDays && nights > stay.maxStayDays) {
                      setBookingError(`Maximum stay is ${stay.maxStayDays} night(s).`);
                      return;
                    }
                    try {
                      createStayBooking({
                        stayId: stay.id,
                        stayTitle: stay.title,
                        stayType: stay.stayType,
                        hostId: stay.hostId,
                        hostName: stay.hostName,
                        guestId: currentUser.id,
                        guestName: currentUser.name,
                        guestEmail: currentUser.email,
                        guestPhone: currentUser.phone,
                        checkInDate,
                        checkOutDate,
                        guests: guestsCount,
                        paymentMethod: payMethod,
                        subtotal: staySubtotal,
                        cleaningFee,
                        securityDeposit,
                        nights: isAnnual ? 365 : nights,
                        commissionRate: stayCommRate,
                        commissionAmount: stayCommAmount,
                        totalAmount: stayTotal,
                        status: stay.instantBooking ? 'Approved' : 'Pending'
                      });
                      setStep('reserved');
                    } catch (err: any) {
                      setBookingError(err?.message || 'Unable to reserve these dates. Please choose different dates.');
                    }
                  })
                }
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
              >
                Confirm &amp; Pay Directly (₦{stayTotal.toLocaleString()})
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">Select Direct Payment Method</p>
              <div className="space-y-2">
                {paymentOptions.filter((p) => p.show).map((opt) => (
                  <label key={opt.id} className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                    payMethod === opt.id
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}>
                    <input
                      type="radio"
                      name="stayPay"
                      checked={payMethod === opt.id}
                      onChange={() => setPayMethod(opt.id)}
                      className="mt-0.5 accent-emerald-600"
                    />
                    <span>
                      <strong className="block text-slate-900 dark:text-white">{opt.label}</strong>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{opt.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
              <button
                onClick={() => requireAuthAction(() => setStep('checkout'))}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition inline-flex items-center justify-center gap-1.5"
              >
                {!currentUser && <Lock className="w-3.5 h-3.5" />}
                {currentUser
                  ? `Proceed to Reservation Checkout (₦${staySubtotal.toLocaleString()})`
                  : `Sign In to Place Booking (₦${staySubtotal.toLocaleString()})`}
              </button>
            </div>
          )}

          <ListingReviewsBlock
            targetType="stay"
            targetId={stay.id}
            targetTitle={stay.title}
            targetOwnerId={stay.hostId}
            onRequireAuth={() => {
              onClose();
              onRequireAuth?.();
            }}
          />
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2">
          <button
            onClick={() =>
              requireAuthAction(() => {
                onStartChat(
                  { id: stay.hostId, name: stay.hostName, role: 'Host' },
                  { type: 'stay', id: stay.id, title: stay.title, price: baseUnitPrice, image: stay.images[0] }
                );
                onClose();
              })
            }
            className="flex-1 py-3 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            {currentUser ? 'Chat with Host' : 'Sign In to Chat'}
          </button>
          <button
            onClick={() =>
              requireAuthAction(() => {
                onStartEmail({
                  id: stay.id,
                  type: 'stay',
                  title: stay.title,
                  recipientName: stay.hostName,
                  recipientRole: 'Property Host'
                });
                onClose();
              })
            }
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title={currentUser ? 'Email Host' : 'Sign in to Email Host'}
          >
            <Mail className="w-4 h-4 text-purple-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

// 4. REAL ESTATE DETAIL MODAL
export const RealEstateDetailModal: React.FC<{
  listing: RealEstateListing | null;
  onClose: () => void;
  onStartChat: (targetUser: any, itemContext?: any) => void;
  onStartEmail: (targetInfo: any) => void;
  onRequireAuth?: () => void;
}> = ({ listing, onClose, onStartChat, onRequireAuth }) => {
  const { currentUser } = useMarketplace();
  const [inspectionBooked, setInspectionBooked] = useState(false);

  useEffect(() => {
    setInspectionBooked(false);
  }, [listing?.id]);

  if (!listing) return null;

  const requireAuthAction = (cb: () => void) => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider capitalize">
            {listing.propertyType.replace(/_/g, ' ')} · Title: {listing.titleDocument}
          </span>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <ListingMediaGallery
            images={listing.images}
            title={listing.title}
            videoUrl={listing.videoUrl}
            youtubeUrl={listing.youtubeUrl}
            isSponsored={listing.isSponsored}
            badgeLeft={
              <span className="px-3 py-1 text-xs font-bold rounded-lg bg-amber-600 text-white shadow-md flex items-center gap-1.5">
                <FileCheck className="w-4 h-4" /> Verified Title: {listing.titleDocument}
              </span>
            }
          />

          <div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {listing.location}, {listing.city}, {listing.state}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">{listing.title}</h2>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2 tabular-nums">
              ₦{listing.price.toLocaleString()}
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Property Specifications</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {listing.description}
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold">Size: {listing.sizeDimension}</span>
              <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold">Title: {listing.titleDocument}</span>
              <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold">Realtor: {listing.agentCompany}</span>
            </div>
          </div>

          {inspectionBooked ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Physical inspection appointment booked! The realtor will contact you with exact coordinates.</span>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">Schedule Physical Site Inspection</p>
              <button
                onClick={() => requireAuthAction(() => setInspectionBooked(true))}
                className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition inline-flex items-center justify-center gap-1.5"
              >
                {!currentUser && <Lock className="w-3.5 h-3.5" />}
                {currentUser ? 'Schedule Physical Site Inspection' : 'Sign In to Book Inspection'}
              </button>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2">
          <button
            onClick={() =>
              requireAuthAction(() => {
                onStartChat(
                  { id: listing.agentId, name: listing.agentName, role: 'Real Estate Agent' },
                  { type: 'real_estate', id: listing.id, title: listing.title, price: listing.price, image: listing.images[0] }
                );
                onClose();
              })
            }
            className="flex-1 py-3 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-amber-400" />
            {currentUser ? 'Chat with Realtor' : 'Sign In to Chat'}
          </button>
          <a
            href={`tel:${listing.agentPhone}`}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title="Call Realtor"
          >
            <Phone className="w-4 h-4 text-emerald-600" />
          </a>
        </div>
      </div>
    </div>
  );
};

// 5. RIDE DETAIL MODAL
export const RideDetailModal: React.FC<{
  ride: RideListing | null;
  onClose: () => void;
  onStartChat: (targetUser: any, itemContext?: any) => void;
  onRequireAuth?: () => void;
}> = ({ ride, onClose, onStartChat, onRequireAuth }) => {
  const { currentUser } = useMarketplace();
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    setRequested(false);
  }, [ride?.id]);

  if (!ride) return null;

  const requireAuthAction = (cb: () => void) => {
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white capitalize">
              {ride.vehicleType.replace('_', ' ')} Shuttle
            </h3>
            <p className="text-xs text-slate-500">
              Base: {ride.baseCity}, {ride.baseState}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-3">
            <img src={ride.avatar} alt={ride.driverName} className="w-12 h-12 rounded-full object-cover border-2 border-cyan-500" />
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ride.driverName}</h4>
              <p className="text-slate-500">
                {ride.vehicleModel} · Plate: {ride.vehiclePlate}
              </p>
              <p className="text-cyan-600 font-bold">{ride.ratePerKmOrTrip}</p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl space-y-1">
            <p className="font-bold text-slate-800 dark:text-slate-200">Popular Routes:</p>
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400">
              {ride.popularRoutes.map((rt) => (
                <li key={rt}>{rt}</li>
              ))}
            </ul>
          </div>

          {requested ? (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Ride request dispatched! Driver has your pickup location.</span>
            </div>
          ) : (
            <button
              onClick={() => requireAuthAction(() => setRequested(true))}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold transition shadow inline-flex items-center justify-center gap-1.5"
            >
              {!currentUser && <Lock className="w-3.5 h-3.5" />}
              {currentUser
                ? `Request Driver Pick-Up (Starting ₦${ride.startingFare.toLocaleString()})`
                : `Sign In to Book Ride (From ₦${ride.startingFare.toLocaleString()})`}
            </button>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={() =>
                requireAuthAction(() => {
                  onStartChat(
                    { id: ride.driverId, name: ride.driverName, avatar: ride.avatar, role: 'Ride Driver' },
                    { type: 'ride', id: ride.id, title: ride.vehicleModel, price: ride.startingFare, image: ride.vehicleImage }
                  );
                  onClose();
                })
              }
              className="flex-1 py-2.5 rounded-xl bg-[#071b49] text-white font-bold transition flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              {currentUser ? 'Chat Driver' : 'Sign In to Chat'}
            </button>
            <a
              href={`tel:${ride.driverPhone}`}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
            >
              <Phone className="w-4 h-4 text-emerald-600" /> Call
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
