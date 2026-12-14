import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Laptop,
  MoreVertical,
  Share2,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { media } from '@/utils/media';

type Platform = 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'other';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PlatformInfo {
  label: string;
  badge: string;
  steps: string[];
  note?: string;
}

const PLATFORM_INFO: Record<Platform, PlatformInfo> = {
  ios: {
    label: 'iPhone & iPad',
    badge: 'Safari',
    steps: [
      'Open this site in Safari (in-app browsers cannot install the app).',
      'Tap the Share button in the Safari toolbar.',
      'Choose "Add to Home Screen", then tap "Add".',
    ],
    note: 'The app then opens full-screen from your Home Screen with the official ISNM logo.',
  },
  android: {
    label: 'Android phone & tablet',
    badge: 'Chrome',
    steps: [
      'Open this site in Google Chrome.',
      'Tap the menu (three dots) in the top-right corner.',
      'Choose "Install app" or "Add to Home screen", then confirm.',
    ],
    note: 'Android may also show its own install banner once the app is eligible.',
  },
  windows: {
    label: 'Windows PC',
    badge: 'Edge / Chrome',
    steps: [
      'Open this site in Microsoft Edge or Google Chrome.',
      'Click the install icon in the address bar, or open the browser menu.',
      'Choose "Install ISNM" or "Apps > Install this site as an app".',
    ],
    note: 'The installed app runs in its own window with a Start menu and taskbar shortcut.',
  },
  macos: {
    label: 'Mac',
    badge: 'Safari / Chrome',
    steps: [
      'Open this site in Safari 17+ or Google Chrome.',
      'In Safari choose File > Add to Dock. In Chrome use the install icon in the address bar.',
      'Confirm to add the ISNM app to your Dock or Applications.',
    ],
    note: 'Desktop installation requires a current browser version.',
  },
  linux: {
    label: 'Desktop (Linux)',
    badge: 'Chrome / Edge',
    steps: [
      'Open this site in Google Chrome or Microsoft Edge.',
      'Click the install icon in the address bar.',
      'Confirm "Install" to create a desktop application entry.',
    ],
  },
  other: {
    label: 'Your device',
    badge: 'Browser',
    steps: [
      'Open this site in a modern browser such as Chrome, Edge or Safari.',
      'Look for "Install app" or "Add to Home Screen" in the browser menu.',
      'Confirm to install the ISNM application.',
    ],
    note: 'Installation support depends on your browser and operating system.',
  },
};

const INSTALLED_KEY = 'isnm.install.installed';
const DISMISSED_KEY = 'isnm.install.dismissed';

function readDismissed(): boolean {
  try {
    const v = sessionStorage.getItem(DISMISSED_KEY);
    if (!v) return false;
    // session dismiss lasts for this browser session only
    return v === '1';
  } catch {
    return false;
  }
}

function writeDismissed() {
  try { sessionStorage.setItem(DISMISSED_KEY, '1'); } catch { /* ignore */ }
}

function readDeferredPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return (window as Window & { __isnmInstallPrompt?: BeforeInstallPromptEvent | null }).__isnmInstallPrompt ?? null;
}

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1;
  if (/iPhone|iPad|iPod/i.test(ua) || iPadOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macos';
  if (/Linux/i.test(ua)) return 'linux';
  return 'other';
}

function detectInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(INSTALLED_KEY) === '1') return true;
  } catch {
    /* Storage may be unavailable in private modes; fall through to media queries. */
  }
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone = (navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(standalone || iosStandalone);
}

function platformIcon(platform: Platform) {
  if (platform === 'ios' || platform === 'android') return <Smartphone size={15} aria-hidden="true" />;
  if (platform === 'windows' || platform === 'macos' || platform === 'linux') return <Laptop size={15} aria-hidden="true" />;
  return <Download size={15} aria-hidden="true" />;
}

export function InstallPrompt() {
  const location = useLocation();
  const platform = useMemo<Platform>(() => detectPlatform(), []);
  const info = PLATFORM_INFO[platform];
  const [installed, setInstalled] = useState<boolean>(() => detectInstalled());
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(() => readDeferredPrompt());
  const [visible, setVisible] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const onInstallPage = /\/install\/?$/i.test(location.pathname);

  useEffect(() => {
    if (readDismissed()) return;
    const showTimer = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    const syncPrompt = () => setDeferred(readDeferredPrompt());
    const onInstalled = () => {
      try {
        localStorage.setItem(INSTALLED_KEY, '1');
      } catch {
        /* Ignore storage failures. */
      }
      setInstalled(true);
      setDeferred(null);
      setVisible(false);
      setSheetOpen(false);
    };
    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayMode = () => {
      if (standaloneQuery?.matches) onInstalled();
    };

    window.addEventListener('isnm:installprompt', syncPrompt);
    window.addEventListener('isnm:appinstalled', onInstalled);
    standaloneQuery?.addEventListener?.('change', onDisplayMode);
    syncPrompt();

    return () => {
      window.removeEventListener('isnm:installprompt', syncPrompt);
      window.removeEventListener('isnm:appinstalled', onInstalled);
      standaloneQuery?.removeEventListener?.('change', onDisplayMode);
    };
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  if (installed || onInstallPage) return null;

  const beginInstall = async () => {
    if (!deferred || busy) {
      setSheetOpen(true);
      return;
    }
    setBusy(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === 'accepted') {
        setVisible(false);
      }
    } catch {
      setSheetOpen(true);
    } finally {
      setBusy(false);
      setDeferred(null);
    }
  };

  if (!visible) return null;

  return (
    <>
      <aside className="isnm-install-prompt" role="complementary" aria-label="Install the ISNM app">
        <button
          type="button"
          className="isnm-install-prompt__close"
          aria-label="Dismiss install prompt"
          onClick={() => { writeDismissed(); setVisible(false); }}
        >
          <X size={15} aria-hidden="true" />
        </button>

        <div className="isnm-install-prompt__top">
          <span className="isnm-install-prompt__logo">
            <img
              src={media('images/school-logo-clean.png')}
              alt=""
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
              onError={(event) => {
                (event.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </span>
          <div className="isnm-install-prompt__intro">
            <span className="isnm-install-prompt__eyebrow">
              <Sparkles size={12} aria-hidden="true" /> Official ISNM App
            </span>
            <strong>Install on this device</strong>
            <span className="isnm-install-prompt__chip">
              {platformIcon(platform)} {info.badge}
            </span>
          </div>
        </div>

        <p className="isnm-install-prompt__copy">
          Launch ISNM from your home screen, Start menu or Dock - full-screen, fast, and ready when you need it.
          No app store required.
        </p>

        <div className="isnm-install-prompt__actions">
          <button type="button" className="isnm-install-prompt__primary" onClick={beginInstall} disabled={busy}>
            <Download size={16} aria-hidden="true" />
            {deferred ? (busy ? 'Opening...' : 'Install now') : 'How to install'}
          </button>
          <button type="button" className="isnm-install-prompt__ghost" onClick={() => { writeDismissed(); setVisible(false); }}>
            Not now
          </button>
        </div>
      </aside>

      {sheetOpen ? (
        <div className="isnm-install-sheet" role="dialog" aria-modal="true" aria-labelledby="isnm-install-sheet-title">
          <button
            type="button"
            className="isnm-install-sheet__scrim"
            aria-label="Close install instructions"
            onClick={() => setSheetOpen(false)}
          />
          <div className="isnm-install-sheet__panel">
            <button
              type="button"
              className="isnm-install-sheet__close"
              aria-label="Close install instructions"
              onClick={() => setSheetOpen(false)}
              ref={closeRef}
            >
              <X size={18} aria-hidden="true" />
            </button>

            <header className="isnm-install-sheet__head">
              <span className="isnm-install-sheet__logo">
                <img src={media('images/school-logo-clean.png')} alt="" width={52} height={52} loading="lazy" decoding="async" />
              </span>
              <div>
                <span className="isnm-install-prompt__eyebrow">
                  <Sparkles size={12} aria-hidden="true" /> {info.label}
                </span>
                <h2 id="isnm-install-sheet-title">Install the ISNM app</h2>
                <p>Works on iPhone, iPad, Android, Windows, Mac and Linux.</p>
              </div>
            </header>

            <ol className="isnm-install-sheet__steps">
              {info.steps.map((step, index) => (
                <li key={step}>
                  <span className="isnm-install-sheet__num">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {info.note ? <p className="isnm-install-sheet__note">{info.note}</p> : null}

            {platform === 'ios' ? (
              <div className="isnm-install-sheet__hint">
                <Share2 size={16} aria-hidden="true" /> Look for the Share icon at the bottom (iPhone) or top (iPad).
              </div>
            ) : null}
            {platform === 'android' ? (
              <div className="isnm-install-sheet__hint">
                <MoreVertical size={16} aria-hidden="true" /> The menu is at the top-right of Chrome.
              </div>
            ) : null}

            <div className="isnm-install-sheet__actions">
              {deferred ? (
                <button type="button" className="isnm-install-prompt__primary" onClick={beginInstall} disabled={busy}>
                  <Download size={16} aria-hidden="true" />
                  {busy ? 'Opening...' : 'Install now'}
                </button>
              ) : null}
              <button type="button" className="isnm-install-prompt__ghost" onClick={() => setSheetOpen(false)}>
                <CheckCircle2 size={15} aria-hidden="true" /> Got it
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
