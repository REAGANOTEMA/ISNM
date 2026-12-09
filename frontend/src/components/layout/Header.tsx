import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  X,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  LogIn,
  UserRound,
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
} from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { media, phpUrl } from '@/utils/media';

type NavChild = { label: string; href: string };
type NavItem = { label: string; href?: string; children?: NavChild[] };

const NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    children: [
      { label: 'About ISNM', href: '/about' },
      { label: 'Our History', href: '/history' },
      { label: 'Organogram', href: '/organogram' },
    ],
  },
  { label: 'Programs', href: '/programs' },
  { label: 'Admissions', href: '/admissions' },
  {
    label: 'Explore',
    children: [
      { label: 'Gallery', href: '/gallery' },
      { label: 'Events', href: '/events' },
      { label: 'Student Life', href: '/student-life' },
      { label: 'Facilities', href: '/facilities' },
      { label: 'Clinical Training', href: '/clinical-training' },
      { label: 'Partnerships', href: '/partnerships' },
      { label: 'Resources', href: '/resources' },
    ],
  },
  { label: 'News', href: '/news' },
  {
    label: 'Get Involved',
    children: [
      { label: 'Donate', href: '/donate' },
      { label: 'Volunteer', href: '/volunteer' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

/** Legacy PHP/absolute URLs open directly; app routes go through the router. */
const isAppRoute = (href: string): boolean =>
  href.startsWith('/') && !href.startsWith('/ISNM/') && !/^https?:/i.test(href);

function RouteLink({
  href,
  className,
  children,
  onClick,
  role,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  role?: string;
}) {
  if (isAppRoute(href)) {
    return (
      <Link to={href} className={className} onClick={onClick} role={role}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} onClick={onClick} role={role}>
      {children}
    </a>
  );
}

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  if (item.children) {
    return (
      <div className="nav-item has-menu">
        <button type="button" className="nav-link" aria-haspopup="true">
          {item.label}
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <div className="nav-menu" role="menu">
          {item.children.map((child) => (
            <RouteLink key={child.href} href={child.href} role="menuitem" className="nav-menu__link" onClick={onNavigate}>
              {child.label}
            </RouteLink>
          ))}
        </div>
      </div>
    );
  }

  return (
    <RouteLink href={item.href ?? '/'} className="nav-link" onClick={onNavigate}>
      {item.label}
    </RouteLink>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const location = useLocation();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
      if (event.key === 'Tab' && mobileOpen && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('a,button,[tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  useEffect(() => { setMobileOpen(false); setOpenMobileGroup(null); }, [location.pathname, location.search]);

  useEffect(() => {
    if (mobileOpen) {
      const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('button,a')?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [mobileOpen]);

  const close = () => { setMobileOpen(false); setOpenMobileGroup(null); };
  const toggleGroup = (label: string) => setOpenMobileGroup((g) => (g === label ? null : label));

  return (
    <header className="site-header">
      <div className="topbar">
        <Container className="topbar__inner">
          <p className="topbar__motto">
            <GraduationCap size={15} aria-hidden="true" />
            Chosen to Serve, Based on a disciplined mind for health action
          </p>
          <div className="topbar__contact">
            <a href="tel:+256782990403">
              <Phone size={14} aria-hidden="true" /> 0782 990 403
            </a>
            <a href="mailto:iganganursingschool@gmail.com">
              <Mail size={14} aria-hidden="true" /> iganganursingschool@gmail.com
            </a>
            <span>
              <MapPin size={14} aria-hidden="true" /> Iganga, Uganda
            </span>
          </div>
        </Container>
      </div>

      <div className="masthead">
        <Container className="masthead__inner">
          <Link to="/" className="brand" aria-label="ISNM homepage">
            <img className="brand__logo" src={media('images/school-logo-clean.png')} alt="ISNM logo" width={68} height={68} loading="eager" decoding="async"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            <span className="brand__text">
              <span className="brand__name">Iganga School of Nursing <em>&amp;</em> Midwifery</span>
              <span className="brand__tagline">Registered with the Ministry of Education &amp; Sports and Uganda Nurses and Midwives Council</span>
            </span>
          </Link>

          <div className="masthead__actions">
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />} className="hide-sm">
              Apply Now
            </Button>
            <button
              type="button"
              className={`menu-toggle${mobileOpen ? ' is-open' : ''}`}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((value) => !value)}
            >
              <span className="menu-toggle__icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </Container>
      </div>

      <nav className={`mainnav${scrolled ? ' is-scrolled' : ''}`} aria-label="Primary">
        <Container className="mainnav__inner">
          <div className="mainnav__links">
            {NAV.map((item) => (
              <NavLink key={item.label} item={item} />
            ))}
          </div>
          <div className="mainnav__portals">
            <Link to="/login?type=staff" className="nav-portal">
              <LogIn size={15} aria-hidden="true" /> Staff
            </Link>
            <Link to="/login?type=student" className="nav-portal">
              <UserRound size={15} aria-hidden="true" /> Student
            </Link>
          </div>
        </Container>
      </nav>

      <div className={`mobile-drawer${mobileOpen ? ' is-open' : ''}`} aria-hidden={!mobileOpen}>
        <div className="mobile-drawer__panel" id="mobile-nav-drawer" ref={panelRef} role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="mobile-drawer__head">
            <div className="mobile-drawer__brand">
              <img src={media('images/school-logo-clean.png')} alt="ISNM logo" width={46} height={46}  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
              <span className="mobile-drawer__brand-name">ISNM</span>
            </div>
            <button type="button" className="menu-toggle menu-toggle--close" aria-label="Close menu" onClick={close}>
              <X size={22} />
            </button>
          </div>

          <nav className="mobile-drawer__nav" aria-label="Mobile primary">
            {NAV.map((item) => {
              const isGroup = !!item.children;
              const isOpen = openMobileGroup === item.label;
              return (
                <div key={item.label} className={`mobile-group${isGroup ? ' is-collapsible' : ''}${isOpen ? ' is-open' : ''}`}>
                  {isGroup ? (
                    <>
                      <button
                        type="button"
                        className="mobile-group__toggle"
                        aria-expanded={isOpen}
                        aria-controls={`mobile-group-${item.label.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => toggleGroup(item.label)}
                      >
                        <span>{item.label}</span>
                        <ChevronDown size={16} className="mobile-group__chev" aria-hidden="true" />
                      </button>
                      <div className="mobile-group__links" id={`mobile-group-${item.label.replace(/\s+/g, '-').toLowerCase()}`}>
                        <div className="mobile-group__links-inner">
                          {item.children!.map((child) => (
                            <RouteLink key={child.href} href={child.href} onClick={close}>
                              {child.label}
                            </RouteLink>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <RouteLink href={item.href ?? '/'} onClick={close} className="mobile-group__top">
                      {item.label}
                    </RouteLink>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="mobile-drawer__cta">
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />} onClick={close}>
              Apply Now
            </Button>
            <Button to="/login?type=staff" variant="outline" icon={<LogIn size={16} />} onClick={close}>
              Staff Login
            </Button>
            <Button to="/login?type=student" variant="outline" icon={<UserRound size={16} />} onClick={close}>
              Student Login
            </Button>
          </div>

          <div className="mobile-drawer__contact">
            <a href="tel:+256782990403"><Phone size={15} /> 0782 990 403</a>
            <a href="mailto:iganganursingschool@gmail.com"><Mail size={15} /> Email admissions</a>
            <div className="mobile-drawer__social">
              <a href="https://www.facebook.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
              <a href="https://twitter.com/iganganursing" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><Twitter size={18} /></a>
              <a href="https://www.instagram.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
              <a href="https://www.linkedin.com/company/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>
            </div>
          </div>
        </div>
        <button type="button" className="mobile-drawer__scrim" aria-label="Close menu" onClick={close} tabIndex={-1} />
      </div>
    </header>
  );
}

