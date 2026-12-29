import React, { useState } from 'react';
import { X, PlusCircle, CheckCircle2, Lock } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MediaUploadField } from './dashboard/MediaUploadField';

interface SuggestCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequireAuth?: () => void;
}

export const SuggestCategoryModal: React.FC<SuggestCategoryModalProps> = ({
  isOpen,
  onClose,
  onRequireAuth
}) => {
  const { currentUser, submitSuggestedCategory } = useMarketplace();
  const [categoryName, setCategoryName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState(currentUser ? `${currentUser.city}, ${currentUser.state}` : '');
  const [contactInfo, setContactInfo] = useState(currentUser?.phone || '');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onClose();
      onRequireAuth?.();
      return;
    }
    if (!categoryName.trim() || !description.trim() || !price || !contactInfo.trim()) return;

    submitSuggestedCategory({
      submittedByUserId: currentUser.id,
      submittedByName: currentUser.name,
      categoryName: categoryName.trim(),
      description: description.trim(),
      images,
      videoUrl: videoUrl || undefined,
      videoThumbnail: videoThumbnail || undefined,
      youtubeUrl: youtubeUrl.trim() || undefined,
      price: Number(price),
      location: location.trim() || `${currentUser.city}, ${currentUser.state}`,
      contactInfo: contactInfo.trim()
    });
    setCategoryName('');
    setDescription('');
    setPrice('');
    setImages([]);
    setVideoUrl('');
    setVideoThumbnail('');
    setYoutubeUrl('');
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Other Services
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-purple-600" /> Add Your Own Service Category
            </h3>
          </div>
          <button type="button" onClick={handleClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 text-xs">
          {!currentUser ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Sign in required to suggest a service category</p>
              <p className="text-slate-500 max-w-sm mx-auto">
                Please create an account or sign in so our administrator can review, approve, and link your listing to your profile.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequireAuth?.();
                }}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
                Create Account / Sign In
              </button>
            </div>
          ) : submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                Submitted to Moderation Queue
              </h4>
              <p className="text-slate-500 max-w-md mx-auto">
                Thank you! Your custom service category and listing details have been sent to the administrator for review. They can approve, rename, merge, or reject it.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 px-6 py-2.5 rounded-xl bg-[#071b49] text-white font-bold"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-slate-500">
                Suggest a new service category not listed yet. New submissions go to the administrator&apos;s moderation queue before appearing publicly.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g. Solar Inverter Calibration, Drone Photography, Piano Tuning"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Starting Price (₦) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 15000"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City / State / Coverage Area"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Contact Information (Phone / Email / WhatsApp) *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="+234 800 000 0000 · email@domain.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Service Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this service includes, experience, equipment, and turnaround time..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <MediaUploadField
                images={images}
                onChangeImages={setImages}
                videoUrl={videoUrl}
                onChangeVideoUrl={setVideoUrl}
                videoThumbnail={videoThumbnail}
                onChangeVideoThumbnail={setVideoThumbnail}
                youtubeUrl={youtubeUrl}
                onChangeYoutubeUrl={setYoutubeUrl}
                videoLabel="Service Video (strict max 60 seconds)"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow"
                >
                  Submit for Admin Review
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
