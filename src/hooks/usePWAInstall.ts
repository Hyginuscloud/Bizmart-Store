import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallPlatform = 'android' | 'ios' | 'windows' | 'tablet';

// Module-level shared PWA install state so Header, Footer, Modals, and Sections stay in sync
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedIsInstalled = false;
let sharedInstallError: string | null = null;
let listenersInitialized = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function detectEnvironment() {
  if (typeof window === 'undefined') {
    return {
      isInstalled: false,
      isIOS: false,
      detectedPlatform: 'android' as InstallPlatform,
      isInIframe: false
    };
  }

  const standaloneMatch =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIPad =
    /ipad/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIPhone = /iphone|ipod/.test(ua);
  const isAndroid = /android/.test(ua);
  const isAndroidTablet = isAndroid && !/mobile/.test(ua);
  const isWindows = /windows|win32|win64/.test(ua);

  let detectedPlatform: InstallPlatform = 'windows';
  if (isIPad || isAndroidTablet || /tablet|playbook|silk/.test(ua)) {
    detectedPlatform = 'tablet';
  } else if (isIPhone) {
    detectedPlatform = 'ios';
  } else if (isWindows) {
    detectedPlatform = 'windows';
  } else if (isAndroid) {
    detectedPlatform = 'android';
  }

  return {
    isInstalled: standaloneMatch,
    isIOS: isIPhone || isIPad,
    detectedPlatform,
    isInIframe
  };
}

function initSharedListeners() {
  if (listenersInitialized || typeof window === 'undefined') return;
  listenersInitialized = true;

  sharedIsInstalled = detectEnvironment().isInstalled;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedInstallError = null;
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    sharedIsInstalled = true;
    sharedDeferredPrompt = null;
    sharedInstallError = null;
    notifySubscribers();
  });
}

// Initialize immediately on module load so we never miss an early beforeinstallprompt event
initSharedListeners();

export async function triggerDirectPWAInstall(): Promise<{
  status: 'installed' | 'dismissed' | 'unavailable';
}> {
  sharedInstallError = null;
  if (!sharedDeferredPrompt) {
    return { status: 'unavailable' };
  }

  const promptEvent = sharedDeferredPrompt;
  // Clear immediately because browsers allow calling prompt() only once per event
  sharedDeferredPrompt = null;
  notifySubscribers();

  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      sharedIsInstalled = true;
      notifySubscribers();
      return { status: 'installed' };
    }
    return { status: 'dismissed' };
  } catch {
    sharedInstallError = 'Follow the quick steps below to finish installing Bizmart Store directly on your device.';
    notifySubscribers();
    return { status: 'unavailable' };
  }
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [env] = useState(() => detectEnvironment());

  useEffect(() => {
    initSharedListeners();
    const onUpdate = () => setTick((t) => t + 1);
    subscribers.add(onUpdate);
    return () => {
      subscribers.delete(onUpdate);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const result = await triggerDirectPWAInstall();
    return result.status === 'installed';
  };

  return {
    isInstallable: !!sharedDeferredPrompt,
    isInstalled: sharedIsInstalled || env.isInstalled,
    isIOS: env.isIOS,
    detectedPlatform: env.detectedPlatform,
    isInIframe: env.isInIframe,
    installError: sharedInstallError,
    install
  };
}
