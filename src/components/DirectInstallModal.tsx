import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  Tablet,
  Monitor,
  Share,
  PlusSquare,
  MoreVertical,
  ExternalLink,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import { InstallPlatform, usePWAInstall } from '../hooks/usePWAInstall';

interface DirectInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToWebsite?: () => void;
}

const PLATFORMS: { id: InstallPlatform; label: string; icon: React.ReactNode }[] = [
  { id: 'android', label: 'Android', icon: <Smartphone className="w-4 h-4" /> },
  { id: 'ios', label: 'iPhone', icon: <Share className="w-4 h-4" /> },
  { id: 'tablet', label: 'Tablet', icon: <Tablet className="w-4 h-4" /> },
  { id: 'windows', label: 'Windows', icon: <Monitor className="w-4 h-4" /> }
];

export const DirectInstallModal: React.FC<DirectInstallModalProps> = ({
  isOpen,
  onClose,
  onBackToWebsite
}) => {
  const {
    isInstallable,
    isInstalled,
    detectedPlatform,
    isInIframe,
    installError,
    install
  } = usePWAInstall();

  const [selectedPlatform, setSelectedPlatform] = useState<InstallPlatform>(detectedPlatform);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedPlatform(detectedPlatform);
    }
  }, [isOpen, detectedPlatform]);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    setInstalling(true);
    const ok = await install();
    setInstalling(false);
    if (ok) {
      onClose();
    }
  };

  const handleBack = () => {
    onClose();
    if (onBackToWebsite) onBackToWebsite();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] p-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Bizmart Store"
              className="w-12 h-12 rounded-xl bg-white p-1 shadow-md"
            />
            <div>
              <h3 className="font-extrabold text-base sm:text-lg leading-tight">
                Install Bizmart Store App
              </h3>
              <p className="text-[11px] text-orange-100">
                Direct install for Android, iPhone, Tablet &amp; Windows
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install dialog"
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {isInstalled ? (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  Bizmart Store is already installed!
                </p>
                <p className="text-emerald-700 dark:text-emerald-300 mt-1">
                  Open it anytime from your home screen, app drawer, dock, or Windows Start menu.
                </p>
              </div>
            </div>
          ) : (
            <>
              {isInstallable && (
                <button
                  type="button"
                  onClick={handleNativeInstall}
                  disabled={installing}
                  className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>{installing ? 'Starting Direct Install...' : 'Download & Install Now'}</span>
                </button>
              )}

              {installError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-medium">
                  {installError}
                </div>
              )}

              {isInIframe && (
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-blue-900 dark:text-blue-200 leading-relaxed">
                    Open the live site outside the preview frame to trigger direct 1-click download and installation on your device.
                  </p>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Browser
                  </a>
                </div>
              )}

              {/* Platform tabs */}
              <div className="grid grid-cols-4 gap-2">
                {PLATFORMS.map((p) => {
                  const active = selectedPlatform === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlatform(p.id)}
                      className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border font-bold transition ${
                        active
                          ? 'bg-[#071b49] text-white border-[#071b49]'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                      }`}
                    >
                      {p.icon}
                      <span className="text-[11px]">{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-slate-700 dark:text-slate-200 leading-relaxed">
                {selectedPlatform === 'android' && (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">Android Direct Install</p>
                    <p className="flex flex-wrap items-center gap-1">
                      1. Open in <strong>Chrome</strong> or <strong>Samsung Internet</strong> and tap
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-semibold">
                        <MoreVertical className="w-3 h-3" /> Menu
                      </span>
                    </p>
                    <p>2. Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</p>
                    <p>3. Confirm <strong>Install</strong> — the app downloads straight to your phone.</p>
                  </>
                )}

                {selectedPlatform === 'ios' && (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">iPhone Direct Install (Safari)</p>
                    <p className="flex flex-wrap items-center gap-1">
                      1. Tap the
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-semibold text-blue-600">
                        <Share className="w-3 h-3" /> Share
                      </span>
                      button in Safari.
                    </p>
                    <p className="flex flex-wrap items-center gap-1">
                      2. Scroll and tap
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-semibold">
                        <PlusSquare className="w-3 h-3 text-emerald-600" /> Add to Home Screen
                      </span>
                    </p>
                    <p>3. Tap <strong>Add</strong> in the top-right to install Bizmart Store.</p>
                  </>
                )}

                {selectedPlatform === 'tablet' && (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">Tablet Direct Install (iPad &amp; Android)</p>
                    <p><strong>iPad (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong> → <strong>Add</strong>.</p>
                    <p><strong>Android Tablet (Chrome):</strong> Tap <strong>⋮ Menu</strong> → <strong>Install app</strong> → <strong>Install</strong>.</p>
                  </>
                )}

                {selectedPlatform === 'windows' && (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">Windows PC Direct Install</p>
                    <p><strong>Chrome:</strong> Click the <strong>Install</strong> icon in the address bar (or <strong>⋮</strong> → <strong>Cast, save, and share</strong> → <strong>Install page as app</strong>).</p>
                    <p><strong>Microsoft Edge:</strong> Click <strong>⋯</strong> → <strong>Apps</strong> → <strong>Install this site as an app</strong>.</p>
                    <p>Pin <strong>Bizmart Store</strong> to your taskbar or Start menu after it installs.</p>
                  </>
                )}
              </div>
            </>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
