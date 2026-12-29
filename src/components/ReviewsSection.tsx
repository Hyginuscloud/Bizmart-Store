import React, { useState } from 'react';
import { Star, ShieldCheck, MessageSquarePlus, X, CheckCircle2, Quote } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Review } from '../types/marketplace';

interface ReviewsSectionProps {
  onRequireAuth?: () => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ onRequireAuth }) => {
  const { reviews, addReview, currentUser } = useMarketplace();
  const [filterType, setFilterType] = useState<'all' | Review['targetType']>('all');
  const [showModal, setShowModal] = useState(false);

  const [targetType, setTargetType] = useState<Review['targetType']>('platform');
  const [targetTitle, setTargetTitle] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedNote, setSubmittedNote] = useState(false);

  const filteredReviews =
    filterType === 'all' ? reviews : reviews.filter((r) => r.targetType === filterType);

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleOpenWrite = () => {
    if (!currentUser) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    setSubmittedNote(false);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || comment.trim().length < 8) return;

    addReview({
      targetType,
      targetTitle: targetTitle.trim() || undefined,
      authorName: currentUser.name,
      authorRole: currentUser.roles.includes('seller') ? 'Verified Member' : 'Shopper',
      authorLocation: `${currentUser.city}, ${currentUser.state}`,
      rating,
      comment: comment.trim(),
      isVerifiedPurchase: true
    });

    setTargetTitle('');
    setComment('');
    setRating(5);
    setSubmittedNote(true);
    setTimeout(() => {
      setShowModal(false);
      setSubmittedNote(false);
    }, 1200);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Verified Customer Feedback
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Customer Reviews &amp; Testimonials
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Read real experiences from shoppers, service clients, hosts, and merchants across GlobalBizMart.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2 shadow-sm">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
              {averageRating}
            </span>
            <span className="text-[11px] text-slate-500">
              ({reviews.length} public review{reviews.length === 1 ? '' : 's'})
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenWrite}
            className="px-4 py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white text-xs font-bold transition shadow-sm inline-flex items-center gap-1.5"
          >
            <MessageSquarePlus className="w-4 h-4 text-orange-400" />
            <span>{currentUser ? 'Write a Review' : 'Sign In to Review'}</span>
          </button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        {[
          { id: 'all', label: 'All Reviews' },
          { id: 'product', label: 'Products' },
          { id: 'service', label: 'Services' },
          { id: 'stay', label: 'Stays & Rentals' },
          { id: 'ride', label: 'Rides' },
          { id: 'platform', label: 'Platform' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
              filterType === tab.id
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Public Reviews Grid (viewable by unregistered visitors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReviews.map((review) => (
          <article
            key={review.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < review.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <Quote className="w-4 h-4 text-orange-400/70" />
              </div>

              {review.targetTitle && (
                <p className="text-[11px] font-bold text-purple-600 dark:text-purple-400 truncate">
                  {review.targetTitle}
                </p>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate">
                  {review.authorName}
                </p>
                <p className="text-slate-500 truncate">
                  {review.authorRole} · {review.authorLocation}
                </p>
              </div>
              {review.isVerifiedPurchase && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Write Verified Review Modal (Registered Users Only) */}
      {showModal && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Submit Verified Review
                </h3>
                <p className="text-[11px] text-slate-500">
                  Posting as {currentUser.name}
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedNote ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="font-bold text-sm text-slate-900 dark:text-white">Thank you for your review!</p>
                <p className="text-slate-500">Your feedback is now visible publicly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Review Category
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as Review['targetType'])}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="platform">GlobalBizMart Platform</option>
                    <option value="product">Product Purchase</option>
                    <option value="service">Artisan / Satellite Service</option>
                    <option value="stay">Short-Let / Accommodation</option>
                    <option value="real_estate">Real Estate</option>
                    <option value="ride">Ride / Transit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Listing or Seller Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={targetTitle}
                    onChange={(e) => setTargetTitle(e.target.value)}
                    placeholder="e.g. DSTV Installation in Lekki"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Star Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-6 h-6 transition ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Your Experience
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={8}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share honest feedback about quality, delivery, or service..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition shadow"
                >
                  Publish Verified Review
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
