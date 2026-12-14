import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Apple,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Laptop,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { media } from '@/utils/media';

type Platform = 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'other';

interface PlatformInfo {
  label: string;
  badge: string;
  steps: string[];
  note?: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PLATFORM_INFO: Record<Platform, PlatformInfo> = {
  ios: {
    label: 'iPhone & iPad',
    badge: 'Safari',
    steps: [
      'Open this site in Safari. In-app browsers cannot install the app.',
      'Tap the Share button in the Safari toolbar.',
      'Choose "Add to Home Screen", then tap "Add".',
    ],
    note: 'The ISNM app then opens full-screen from your Home Screen with the official logo.',
  },
  android: {
    label: 'Android phone & tablet',
    badge: 'Chrome',
    steps: [
      'Open this site in Google Chrome.',
      'Tap the menu (three dots) in the top-right corner.',
      'Choose "Install app" or "Add to Home screen", then confirm.',
    ],
    note: 'Android may also show an install banner automatically once the app is eligible.',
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
    /* ignore */
  }
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone = (navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(standalone || iosStandalone);
}

function platformIcon(platform: Platform) {
  if (platform === 'ios') return <Apple size={14} aria-hidden="true" />;
  if (platform === 'android') return <Smartphone size={14} aria-hidden="true" />;
  if (platform === 'macos' || platform === 'windows' || platform === 'linux') return <Monitor size={14} aria-hidden="true" />;
  return <Download size={14} aria-hidden="true" />;
}

export default function InstallPage() {
  const platform = useMemo<Platform>(() => detectPlatform(), []);
  const info = PLATFORM_INFO[platform];
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(() => readDeferredPrompt());
  const [installed, setInstalled] = useState<boolean>(() => detectInstalled());

  useEffect(() => {
    const sync = () => setInstallEvent(readDeferredPrompt());
    const onInstalled = () => {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* ignore */ }
      setInstalled(true);
      setInstallEvent(null);
    };
    const onDisplay = () => {
      if (window.matchMedia?.('(display-mode: standalone)').matches) onInstalled();
    };
    window.addEventListener('isnm:installprompt', sync);
    window.addEventListener('isnm:appinstalled', onInstalled);
    window.addEventListener('beforeinstallprompt', sync);
    window.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change', onDisplay);
    sync();
    return () => {
      window.removeEventListener('isnm:installprompt', sync);
      window.removeEventListener('isnm:appinstalled', onInstalled);
      window.removeEventListener('beforeinstallprompt', sync);
      window.matchMedia?.('(display-mode: standalone)')?.removeEventListener?.('change', onDisplay);
    };
  }, []);

  const promptInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* ignore */ }
      setInstalled(true);
    }
    setInstallEvent(null);
  };

  return (
    <main className="install-page">
      <section className="install-hero">
        <div className="install-hero__inner">
          <span className="install-eyebrow"><Sparkles size={14} aria-hidden="true" /> Official ISNM Application</span>
          <h1>Install the ISNM app on your device</h1>
          <p>
            Keep the Iganga School of Nursing and Midwifery portal a tap away. Install the app on
            iPhone, iPad, Android, Windows, Mac or Linux for a full-screen, app-like experience - using the
            same secure account you already use on the website.
          </p>
          <div className="install-hero__actions">
            {installEvent && !installed ? (
              <button type="button" className="install-btn install-btn--primary" onClick={promptInstall}>
                <Download size={17} aria-hidden="true" /> Install now
              </button>
            ) : null}
            <Link to="/login?type=staff" className="install-btn install-btn--ghost">
              Staff portal <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/login?type=student" className="install-btn install-btn--ghost">
              Student portal <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="install-device">
            <span className="install-device__logo">
              <img
                src={media('images/school-logo-clean.png')}
                alt="ISNM official logo"
                width={72}
                height={72}
                loading="eager"
                decoding="async"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            </span>
            <div className="install-device__meta">
              <strong>ISNM - Chosen to Serve</strong>
              <span>Works on iPhone, Android, Windows, Mac, Linux &amp; tablet</span>
            </div>
            <span className={`install-chip${installed ? ' is-installed' : ''}`}>
              {installed ? <><CheckCircle2 size={14} /> Installed</> : <>{platformIcon(platform)} {info.badge}</>}
            </span>
          </div>
        </div>
      </section>

      <section className="install-body">
        {installed ? (
          <div className="install-success" role="status">
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <strong>The ISNM app is installed on this device.</strong>
              <p>Launch it from your Home Screen, Start menu, Dock or Applications folder. Sign in with your usual ISNM account.</p>
            </div>
          </div>
        ) : null}

        <div className="install-grid">
          <article className="install-card">
            <header className="install-card__head">
              <span className="install-card__icon">
                {platform === 'ios' || platform === 'android' ? <Smartphone size={20} /> : platform === 'windows' || platform === 'macos' || platform === 'linux' ? <Laptop size={20} /> : <Monitor size={20} />}
              </span>
              <div>
                <h2>{info.label}</h2>
                <span className="install-card__badge">{info.badge} detected</span>
              </div>
            </header>
            <ol className="install-steps">
              {info.steps.map((step, index) => (
                <li key={step}>
                  <span className="install-steps__num">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {info.note ? <p className="install-note">{info.note}</p> : null}
            {platform === 'ios' ? (
              <div className="install-hint">
                <Share2 size={16} aria-hidden="true" /> Look for the Share icon at the bottom (iPhone) or top (iPad).
              </div>
            ) : null}
            {platform === 'android' ? (
              <div className="install-hint">
                <MoreVertical size={16} aria-hidden="true" /> The menu is at the top-right of Chrome.
              </div>
            ) : null}
          </article>

          <aside className="install-aside">
            <div className="install-panel">
              <span className="install-panel__icon"><ShieldCheck size={18} /></span>
              <h3>Secure by design</h3>
              <p>The app shell caches only public files. Student records, finances and staff data are never stored in the shared cache and always require the secure PHP backend.</p>
            </div>
            <div className="install-panel">
              <span className="install-panel__icon"><WifiOff size={18} /></span>
              <h3>Offline aware</h3>
              <p>Already-visited public pages can open without a connection. Sensitive financial and academic actions always wait for a live, secure connection.</p>
            </div>
            <div className="install-panel">
              <span className="install-panel__icon"><CheckCircle2 size={18} /></span>
              <h3>One account</h3>
              <p>Sign in with your existing ISNM staff or student credentials. Permissions and dashboards are exactly the same as on the web portal.</p>
            </div>
          </aside>
        </div>

        <details className="install-others">
          <summary>Using a different device?</summary>
          <div className="install-others__grid">
            {(Object.keys(PLATFORM_INFO) as Platform[])
              .filter((key) => key !== platform && key !== 'other')
              .map((key) => (
                <div className="install-others__item" key={key}>
                  <h3>{PLATFORM_INFO[key].label}</h3>
                  <ol>
                    {PLATFORM_INFO[key].steps.map((step) => (
                      <li key={step}><Check size={13} aria-hidden="true" /> {step}</li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        </details>

        <div className="install-foot">
          <PlusSquare size={16} aria-hidden="true" />
          <span>Installation is a browser feature - no App Store or Play Store download is required. Availability depends on your browser and device.</span>
        </div>
      </section>
    </main>
  );
}
