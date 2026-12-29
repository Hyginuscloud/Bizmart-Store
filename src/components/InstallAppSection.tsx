import React, { useEffect, useState } from 'react';
import {
  Download,
  Smartphone,
  Tablet,
  Monitor,
  ShieldCheck,
  Zap,
  Bell,
  Share,
  PlusSquare,
  CheckCircle2,
  ArrowLeft,
  Globe,
  MoreVertical,
  ExternalLink
} from 'lucide-react';
import { InstallPlatform, usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppSectionProps {
  onBackToWebsite?: () => void;
}

const PLATFORMS: { id: InstallPlatform; label: string; icon: React.ReactNode; subtitle: string }[] = [
  {
    id: 'android',
    label: 'Android',
    icon: <Smartphone className="w-4 h-4" />,
    subtitle: 'Chrome / Samsung Internet'
  },
  {
    id: 'ios',
    label: 'iPhone',
    icon: <Share className="w-4 h-4" />,
    subtitle: 'Safari (iOS)'
  },
  {
    id: 'windows',
    label: 'Windows',
    icon: <Monitor className="w-4 h-4" />,
    subtitle: 'Edge / Chrome PC'
  },
  {
    id: 'tablet',
    label: 'Tablet',
    icon: <Tablet className="w-4 h-4" />,
    subtitle: 'iPad & Android Tablet'
  }
];

export const InstallAppSection: React.FC<InstallAppSectionProps> = ({ onBackToWebsite }) => {
  const {
    isInstallable,
    isInstalled,
    detectedPlatform,
    isInIframe,
    installError,
    install
  } = usePWAInstall();

  const [selectedPlatform, setSelectedPlatform] = useState<InstallPlatform>(detectedPlatform);
  const [showInstallerFlow, setShowInstallerFlow] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  useEffect(() => {
    setSelectedPlatform(detectedPlatform);
  }, [detectedPlatform]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      const success = await install();
      setInstalling(false);
      if (success) {
        setInstallSuccess(true);
        setShowInstallerFlow(false);
        return;
      }
      setShowInstallerFlow(true);
      return;
    }
    setShowInstallerFlow(true);
  };

  const handleBackToWebsite = () => {
    setShowInstallerFlow(false);
    if (onBackToWebsite) {
      onBackToWebsite();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="install-app"
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden scroll-mt-24"
    >
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] p-6 sm:p-10 text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2 shadow-xl flex items-center justify-center shrink-0">
              <img src="/pwa-192x192.png" alt="Bizmart Store App Icon" className="w-full h-full rounded-xl" />
            </div>
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider mb-1.5">
                Android · iPhone · Windows · Tablet
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Bizmart Store App
              </h2>
              <p className="text-xs sm:text-sm text-orange-100 font-medium mt-0.5">
                A Global Marketplace in Your Neighbourhood — install on any device.
              </p>
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto flex flex-col sm:flex-row gap-2.5">
            {isInstalled || installSuccess ? (
              <>
                <div className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>App Installed</span>
                </div>
                <button
                  type="button"
                  onClick={handleBackToWebsite}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#071b49] hover:bg-orange-50 font-extrabold text-xs sm:text-sm shadow-md transition"
                >
                  <ArrowLeft className="w-4 h-4 text-orange-600" />
                  <span>Back to Website</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleInstallClick}
                disabled={installing}
                className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-white text-[#071b49] hover:bg-orange-50 font-extrabold text-xs sm:text-sm shadow-xl transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-orange-600" />
                <span>{installing ? 'Preparing Install...' : 'Install Bizmart Store App'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Success Panel after installation */}
        {(installSuccess || isInstalled) && (
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  Bizmart Store is ready on your device
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                  You can launch it anytime from your home screen, dock, or Windows Start menu—or continue browsing the full website.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleBackToWebsite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Website</span>
              </button>
              <a
                href={typeof window !== 'undefined' ? window.location.origin : '/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 font-bold text-xs transition"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Open Web Version</span>
              </a>
            </div>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">Fast 1-Click Launch</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Opens instantly on Android, iPhone, Windows, and Tablets with lower data usage.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">PayScrow Protected Shopping</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Seamless escrow checkout, order tracking, and 0% launch platform commission.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500 shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">Direct Chat &amp; Bookings</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Reach verified sellers, satellite technicians, apartment hosts, and local drivers fast.
              </p>
            </div>
          </div>
        </div>

        {/* Multi-Platform Installer Panel — Opens automatically when clicking Install */}
        {showInstallerFlow && !isInstalled && !installSuccess && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Choose Your Device to Install Bizmart Store
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Compatible with Android phones, iPhones, Windows PCs, iPads, and Android tablets.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBackToWebsite}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Website</span>
              </button>
            </div>

            {installError && (
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2.5 rounded-xl">
                {installError}
              </p>
            )}

            {isInIframe && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 p-3.5 rounded-xl">
                <p>
                  One-click installation is restricted inside embedded preview frames. Open the live website directly in Chrome, Edge, or Safari to install smoothly.
                </p>
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Site</span>
                </a>
              </div>
            )}

            {/* Platform Selector Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PLATFORMS.map((p) => {
                const active = selectedPlatform === p.id;
                const isDetected = detectedPlatform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlatform(p.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? 'bg-[#071b49] text-white border-[#071b49] shadow-md'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1.5 font-bold text-xs">
                        {p.icon}
                        {p.label}
                      </span>
                      {isDetected && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            active ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                          }`}
                        >
                          Detected
                        </span>
                      )}
                    </div>
                    <p className={`text-[10px] mt-1 ${active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                      {p.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Platform-Specific Install Steps */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 text-xs">
              {selectedPlatform === 'android' && (
                <>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    Install on Android Phone
                  </h4>
                  <ol className="space-y-2 text-slate-600 dark:text-slate-300 list-decimal list-inside">
                    <li>Open this website in <strong>Google Chrome</strong> or <strong>Samsung Internet</strong>.</li>
                    <li className="inline-flex flex-wrap items-center gap-1">
                      <span>Tap the menu button</span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold">
                        <MoreVertical className="w-3 h-3" /> Menu
                      </span>
                      <span>in the top-right corner.</span>
                    </li>
                    <li>Select <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</li>
                    <li>Tap <strong>Install</strong> to place <strong>Bizmart Store</strong> on your home screen &amp; app drawer.</li>
                  </ol>
                </>
              )}

              {selectedPlatform === 'ios' && (
                <>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Share className="w-4 h-4 text-blue-600" />
                    Install on iPhone (Safari)
                  </h4>
                  <ol className="space-y-2 text-slate-600 dark:text-slate-300">
                    <li className="flex flex-wrap items-center gap-1.5">
                      <span>1. Open this website in <strong>Safari</strong> and tap the</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-blue-600">
                        <Share className="w-3 h-3" /> Share
                      </span>
                      <span>icon at the bottom.</span>
                    </li>
                    <li className="flex flex-wrap items-center gap-1.5">
                      <span>2. Scroll down and tap</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold">
                        <PlusSquare className="w-3 h-3 text-emerald-600" /> Add to Home Screen
                      </span>
                    </li>
                    <li>3. Tap <strong>Add</strong> in the top-right corner to install <strong>Bizmart</strong>.</li>
                  </ol>
                </>
              )}

              {selectedPlatform === 'windows' && (
                <>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Monitor className="w-4 h-4 text-purple-600" />
                    Install on Windows PC (Chrome / Microsoft Edge)
                  </h4>
                  <ol className="space-y-2 text-slate-600 dark:text-slate-300 list-decimal list-inside">
                    <li>Look at the right side of the browser address bar for the <strong>Install Bizmart Store</strong> icon.</li>
                    <li>In <strong>Edge</strong>: click <strong>⋯</strong> → <strong>Apps</strong> → <strong>Install this site as an app</strong>.</li>
                    <li>In <strong>Chrome</strong>: click <strong>⋮</strong> → <strong>Cast, save, and share</strong> → <strong>Install page as app</strong>.</li>
                    <li>Click <strong>Install</strong> to launch Bizmart Store in its own window and pin it to your taskbar or Start menu.</li>
                  </ol>
                </>
              )}

              {selectedPlatform === 'tablet' && (
                <>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Tablet className="w-4 h-4 text-orange-500" />
                    Install on Tablet (iPad &amp; Android Tablet)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <p className="font-bold text-slate-900 dark:text-white">iPad (Safari)</p>
                      <p className="text-slate-600 dark:text-slate-300">1. Tap the <strong>Share</strong> icon in the top toolbar.</p>
                      <p className="text-slate-600 dark:text-slate-300">2. Tap <strong>Add to Home Screen</strong>.</p>
                      <p className="text-slate-600 dark:text-slate-300">3. Tap <strong>Add</strong> to finish.</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <p className="font-bold text-slate-900 dark:text-white">Android Tablet (Chrome)</p>
                      <p className="text-slate-600 dark:text-slate-300">1. Tap the <strong>⋮</strong> menu in the top-right corner.</p>
                      <p className="text-slate-600 dark:text-slate-300">2. Tap <strong>Install app</strong> / <strong>Add to Home screen</strong>.</p>
                      <p className="text-slate-600 dark:text-slate-300">3. Tap <strong>Install</strong> to launch full screen.</p>
                    </div>
                  </div>
                </>
              )}

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackToWebsite}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Website</span>
                </button>

                {isInstallable && (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={installing}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>{installing ? 'Opening Installer...' : 'Install Now (1-Click)'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
