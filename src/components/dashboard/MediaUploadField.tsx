import React, { useState } from 'react';
import {
  ImagePlus,
  Video,
  Trash2,
  AlertTriangle,
  Plus,
  Youtube,
  Crop,
  Star,
  CheckCircle2,
  X
} from 'lucide-react';

interface MediaUploadFieldProps {
  images: string[];
  onChangeImages: (images: string[]) => void;
  videoUrl: string;
  onChangeVideoUrl: (url: string) => void;
  videoThumbnail?: string;
  onChangeVideoThumbnail?: (thumb: string) => void;
  youtubeUrl: string;
  onChangeYoutubeUrl: (url: string) => void;
  maxImages?: number;
  videoLabel?: string;
}

const APPROVED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg'
]);

/**
 * Compress an uploaded image to high-resolution JPEG (max 1600px on longest edge)
 * while maintaining crisp detail and safe browser storage size.
 */
const compressImageFile = (file: File, maxDim = 1600, quality = 0.82): Promise<string> => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image file'));
    };
    img.src = objectUrl;
  });
};

/**
 * Center-crop a data URL/image to a target aspect ratio and re-compress cleanly.
 */
const cropImageDataUrl = (
  src: string,
  aspectRatio: number,
  quality = 0.86
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const currentRatio = iw / ih;
      let sx = 0;
      let sy = 0;
      let sw = iw;
      let sh = ih;
      if (currentRatio > aspectRatio) {
        sw = Math.round(ih * aspectRatio);
        sx = Math.round((iw - sw) / 2);
      } else {
        sh = Math.round(iw / aspectRatio);
        sy = Math.round((ih - sh) / 2);
      }
      const outW = Math.min(1280, sw);
      const outH = Math.round(outW / aspectRatio);
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Could not crop external image (try uploading the file directly).'));
    img.src = src;
  });
};

/**
 * Generate a poster thumbnail from an HTML5 video element once loaded.
 */
const captureVideoThumbnail = (videoEl: HTMLVideoElement): Promise<string> => {
  return new Promise((resolve) => {
    const targetTime = Math.min(1, Math.max(0, (videoEl.duration || 1) * 0.15));
    const onSeeked = () => {
      videoEl.removeEventListener('seeked', onSeeked);
      try {
        const w = Math.min(640, videoEl.videoWidth || 640);
        const h = Math.round(w * ((videoEl.videoHeight || 360) / (videoEl.videoWidth || 640)));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoEl, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
          return;
        }
      } catch {
        // ignore thumbnail errors
      }
      resolve('');
    };
    videoEl.addEventListener('seeked', onSeeked);
    try {
      videoEl.currentTime = targetTime;
    } catch {
      resolve('');
    }
  });
};

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  images,
  onChangeImages,
  videoUrl,
  onChangeVideoUrl,
  videoThumbnail = '',
  onChangeVideoThumbnail,
  youtubeUrl,
  onChangeYoutubeUrl,
  maxImages = 8,
  videoLabel = 'Product / Showcase Video (strict max 60 seconds)'
}) => {
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [mediaSuccess, setMediaSuccess] = useState('');
  const [processingMedia, setProcessingMedia] = useState(false);
  const [videoDurationSec, setVideoDurationSec] = useState<number | null>(null);
  const [cropIndex, setCropIndex] = useState<number | null>(null);

  const flashSuccess = (msg: string) => {
    setMediaSuccess(msg);
    setTimeout(() => setMediaSuccess(''), 3500);
  };

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError('');
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const remaining = Math.max(0, maxImages - images.length);
    if (remaining === 0) {
      setMediaError(`Maximum of ${maxImages} images reached.`);
      return;
    }

    setProcessingMedia(true);
    const compressed: string[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!file.type.startsWith('image/')) continue;
      if (file.size > 12 * 1024 * 1024) {
        setMediaError('Each uploaded image must be under 12 MB.');
        continue;
      }
      try {
        const dataUrl = await compressImageFile(file);
        compressed.push(dataUrl);
      } catch {
        setMediaError('Could not process one of the selected images.');
      }
    }
    setProcessingMedia(false);
    if (compressed.length > 0) {
      onChangeImages([...images, ...compressed].slice(0, maxImages));
      flashSuccess(`${compressed.length} image(s) automatically compressed & added.`);
    }
  };

  const handleAddImageUrl = () => {
    setMediaError('');
    const cleaned = imageUrlInput.trim();
    if (!cleaned) return;
    if (images.length >= maxImages) {
      setMediaError(`Maximum of ${maxImages} images reached.`);
      return;
    }
    onChangeImages([...images, cleaned]);
    setImageUrlInput('');
  };

  const handleSetCover = (idx: number) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChangeImages(next);
    flashSuccess('Cover picture updated.');
  };

  const handleApplyCrop = async (ratio: number, label: string) => {
    if (cropIndex === null) return;
    setMediaError('');
    setProcessingMedia(true);
    try {
      const cropped = await cropImageDataUrl(images[cropIndex], ratio);
      const next = [...images];
      next[cropIndex] = cropped;
      onChangeImages(next);
      setCropIndex(null);
      flashSuccess(`Image cropped to ${label} and compressed.`);
    } catch (err: any) {
      setMediaError(err?.message || 'Could not crop this image.');
    } finally {
      setProcessingMedia(false);
    }
  };

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const extOk = /\.(mp4|webm|mov|ogg)$/i.test(file.name);
    if (!APPROVED_VIDEO_TYPES.has(file.type) && !extOk) {
      setMediaError('Unsupported video format. Please upload MP4, WebM, or MOV video.');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setMediaError('Video exceeds 12 MB secure upload cap after compression check. Trim or lower resolution, or paste a YouTube link.');
      return;
    }

    setProcessingMedia(true);
    const objectUrl = URL.createObjectURL(file);
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.muted = true;

    tempVideo.onloadedmetadata = async () => {
      const dur = tempVideo.duration || 0;
      if (!Number.isFinite(dur) || dur <= 0) {
        URL.revokeObjectURL(objectUrl);
        setProcessingMedia(false);
        setMediaError('Could not validate video duration. Please upload a standard MP4 or WebM file.');
        return;
      }
      if (dur > 60.5) {
        URL.revokeObjectURL(objectUrl);
        setProcessingMedia(false);
        setVideoDurationSec(null);
        setMediaError(`Rejected: Video is ${Math.round(dur)} seconds long. Strict maximum duration is 60 seconds (1 minute).`);
        return;
      }

      setVideoDurationSec(Math.round(dur));
      const thumb = await captureVideoThumbnail(tempVideo);
      if (thumb && onChangeVideoThumbnail) {
        onChangeVideoThumbnail(thumb);
      }
      URL.revokeObjectURL(objectUrl);

      const reader = new FileReader();
      reader.onload = () => {
        setProcessingMedia(false);
        if (typeof reader.result === 'string') {
          onChangeVideoUrl(reader.result);
          flashSuccess(`Video validated (${Math.round(dur)}s ≤ 60s), thumbnail generated & ready to preview.`);
        }
      };
      reader.onerror = () => {
        setProcessingMedia(false);
        setMediaError('Could not read video file securely. Please try another MP4/WebM clip.');
      };
      reader.readAsDataURL(file);
    };

    tempVideo.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setProcessingMedia(false);
      setMediaError('Invalid or corrupted video file. Please upload a valid MP4 or WebM clip under 60 seconds.');
    };

    tempVideo.src = objectUrl;
  };

  return (
    <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
      {mediaError && (
        <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-[11px] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{mediaError}</span>
        </div>
      )}

      {mediaSuccess && (
        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{mediaSuccess}</span>
        </div>
      )}

      {/* Pictures */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <ImagePlus className="w-4 h-4 text-orange-500" />
              Pictures ({images.length}/{maxImages}) · Auto-Compressed High-Res
            </span>
            <p className="text-[10px] text-slate-500">First image is your Cover Picture. Use Crop or star icon to adjust.</p>
          </div>
          <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-[11px] transition">
            <Plus className="w-3.5 h-3.5" /> {processingMedia ? 'Processing...' : 'Upload Pictures'}
            <input type="file" accept="image/*" multiple disabled={processingMedia} onChange={handleImageFiles} className="hidden" />
          </label>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Or paste high-res image URL (https://...)"
            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-[11px]"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-[11px]"
          >
            Add
          </button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {images.map((img, i) => (
              <div key={i} className={`rounded-xl overflow-hidden border ${i === 0 ? 'border-orange-500 ring-2 ring-orange-200 dark:ring-orange-900' : 'border-slate-300 dark:border-slate-600'} bg-white dark:bg-slate-900`}>
                <div className="relative aspect-4/3 bg-slate-100">
                  <img src={img} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-orange-500 text-white text-[9px] font-bold">
                      Cover
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between px-1.5 py-1 text-[10px]">
                  <div className="flex items-center gap-1">
                    {i !== 0 && (
                      <button
                        type="button"
                        onClick={() => handleSetCover(i)}
                        className="p-1 rounded hover:bg-amber-50 text-amber-600"
                        title="Set as Cover Picture"
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setCropIndex(i)}
                      className="p-1 rounded hover:bg-blue-50 text-blue-600 inline-flex items-center gap-0.5 font-semibold"
                      title="Crop Image"
                    >
                      <Crop className="w-3 h-3" /> Crop
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeImages(images.filter((_, idx) => idx !== i))}
                    className="p-1 rounded hover:bg-red-50 text-red-600"
                    aria-label="Remove image"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Upload (strict max 60s) */}
      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-purple-600" />
              {videoLabel}
            </span>
            <p className="text-[10px] text-slate-500">MP4, WebM or MOV · Auto thumbnail generation &amp; duration validation (videos over 60s rejected).</p>
          </div>
          <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-[11px] transition">
            <Plus className="w-3.5 h-3.5" /> {processingMedia ? 'Validating...' : 'Upload Video (≤60s)'}
            <input type="file" accept="video/mp4,video/webm,video/quicktime,video/ogg" onChange={handleVideoFile} disabled={processingMedia} className="hidden" />
          </label>
        </div>

        {videoUrl && (
          <div className="space-y-1.5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between text-[10px] font-bold text-purple-700 dark:text-purple-300">
              <span>Preview Before Publishing {videoDurationSec ? `(${videoDurationSec}s / 60s max)` : ''}</span>
              <button
                type="button"
                onClick={() => {
                  onChangeVideoUrl('');
                  onChangeVideoThumbnail?.('');
                  setVideoDurationSec(null);
                }}
                className="text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            </div>
            <video
              src={videoUrl}
              poster={videoThumbnail || undefined}
              controls
              playsInline
              className="w-full max-h-48 rounded-lg bg-black object-contain"
            />
            {videoThumbnail && (
              <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-500">
                <img src={videoThumbnail} alt="Generated video thumbnail" className="w-12 h-8 rounded object-cover border border-slate-300" />
                <span>Auto-generated video cover thumbnail attached</span>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-[10px] text-slate-500 mb-1 flex items-center gap-1">
            <Youtube className="w-3.5 h-3.5 text-red-600" /> Optional YouTube Video Link
          </label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => onChangeYoutubeUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-[11px]"
          />
        </div>
      </div>

      {/* Crop Modal */}
      {cropIndex !== null && images[cropIndex] && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Crop className="w-4 h-4 text-blue-600" /> Crop Product Picture
              </h4>
              <button type="button" onClick={() => setCropIndex(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-4/3 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <img src={images[cropIndex]} alt="Crop preview" className="max-w-full max-h-full object-contain" />
            </div>
            <p className="text-[11px] text-slate-500">Choose an aspect ratio to center-crop and optimize this image:</p>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" disabled={processingMedia} onClick={() => handleApplyCrop(1, '1:1 Square')} className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white font-bold transition">
                1:1 Square
              </button>
              <button type="button" disabled={processingMedia} onClick={() => handleApplyCrop(4 / 3, '4:3 Standard')} className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white font-bold transition">
                4:3 Gallery
              </button>
              <button type="button" disabled={processingMedia} onClick={() => handleApplyCrop(16 / 9, '16:9 Wide')} className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white font-bold transition">
                16:9 Wide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
