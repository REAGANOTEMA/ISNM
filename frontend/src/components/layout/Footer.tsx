import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  MessageCircle,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { Container } from '@/components/common/Container';
import { media, phpUrl } from '@/utils/media';

const EXPLORE = [
  { label: 'About ISNM', href: '/about' },
  { label: 'Our History', href: '/history' },
  { label: 'Programs', href: '/programs' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'News', href: '/news' },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Student Life', href: '/student-life' },
  { label: 'Facilities', href: '/facilities' },
  { label: 'Clinical Training', href: '/clinical-training' },
];

const PORTALS = [
  { label: 'Apply Now', href: phpUrl('application.php') },
  { label: 'Staff Login', href: '/login?type=staff' },
  { label: 'Student Login', href: '/login?type=student' },
  { label: 'Donate', href: '/donate' },
  { label: 'Volunteer', href: '/volunteer' },
  { label: 'Contact', href: '/contact' },
  { label: 'Organogram', href: '/organogram' },
  { label: 'Install App', href: '/install' },
];

const LEGAL = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Cookie Policy', href: '/cookies' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Accessibility', href: '/accessibility' },
  { label: 'Disclaimer', href: '/disclaimer' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact & Support', href: '/contact' },
];

function FooterCol({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`site-footer__col site-footer__col--accordion${open ? ' is-open' : ''}`}>
      <button type="button" className="site-footer__col-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <h3 className="site-footer__col-title">{title}</h3>
      <div className="site-footer__col-body">{children}</div>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__stripe" aria-hidden="true" />
      <Container className="site-footer__grid">
        <div className="site-footer__brand">
          <img src={media('images/school-logo-clean.png')} alt="ISNM official logo" width={84} height={84} className="site-footer__logo" loading="lazy" decoding="async" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display='none';}} />
          <p className="site-footer__eyebrow">Iganga, Uganda</p>
          <h2>Iganga School of Nursing &amp; Midwifery</h2>
          <p className="site-footer__motto">&ldquo;Chosen to Serve&rdquo;</p>
          <p className="site-footer__mission">Based on a disciplined mind for health action. Registered with the Ministry of Education &amp; Sports and the Uganda Nurses and Midwives Council.</p>
          <ul className="site-footer__contact">
            <li><MapPin size={16} aria-hidden="true" /><span>P.O. Box 418, Iganga, Uganda</span></li>
            <li><Phone size={16} aria-hidden="true" /><span><a href="tel:+256782990403">0782 990 403</a> <span className="site-footer__sep">|</span> <a href="tel:+256782633253">0782 633 253</a> <span className="site-footer__sep">|</span> <a href="tel:+256753393340">0753 393 340</a></span></li>
            <li><MessageCircle size={16} aria-hidden="true" /><a href="https://wa.me/256784341555" target="_blank" rel="noopener noreferrer">+256 784 341 555 (WhatsApp)</a></li>
            <li><Mail size={16} aria-hidden="true" /><a href="mailto:iganganursingschool@gmail.com">iganganursingschool@gmail.com</a></li>
            <li><Globe size={16} aria-hidden="true" /><a href="https://igangaschoolofnursingandmidwifery.ac.ug" target="_blank" rel="noopener noreferrer">igangaschoolofnursingandmidwifery.ac.ug</a></li>
          </ul>
          <div className="site-footer__social" aria-label="Social media">
            <a href="https://www.facebook.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
            <a href="https://twitter.com/iganganursing" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><Twitter size={18} /></a>
            <a href="https://www.instagram.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="https://www.linkedin.com/company/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>
          </div>
        </div>

        <FooterCol title="Explore ISNM">
          <ul>
            {EXPLORE.map((item) => (
              <li key={item.href}><Link to={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </FooterCol>

        <FooterCol title="Quick Access">
          <ul>
            {PORTALS.map((item) => (
              <li key={item.href}>{item.href.startsWith('/') ? <Link to={item.href}>{item.label}</Link> : <a href={item.href}>{item.label}</a>}</li>
            ))}
          </ul>
          <Link to="/" className="site-footer__home"><ArrowRight size={15} aria-hidden="true" /> Homepage</Link>
        </FooterCol>

        <FooterCol title="Legal & Help">
          <ul>
            {LEGAL.map((item) => (
              <li key={item.href}><Link to={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </FooterCol>

        <div className="site-footer__col site-footer__developer">
          <p className="site-footer__devkicker">Designed &amp; Developed by</p>
          <a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer" className="site-footer__devbrand" aria-label="ReaganSoft Innovation Limited">
            <span className="site-footer__devlogo-wrap">
              <img src={media('images/reagansoft-innovation-logo.png')} alt="ReaganSoft Innovation logo" className="site-footer__devlogo" loading="lazy" decoding="async" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display='none';}} />
            </span>
            <span className="site-footer__devwordmark">
              <strong>ReaganSoft Innovation Limited</strong>
              <span>Software &bull; Web &bull; Systems</span>
            </span>
          </a>
          <div className="site-footer__devactions">
            <a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer" className="site-footer__devpill">Website</a>
            <a href="https://wa.me/256772514889" target="_blank" rel="noopener noreferrer" className="site-footer__devpill site-footer__devpill--gold">WhatsApp</a>
          </div>
          <ul className="site-footer__devlinks">
            <li><a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer"><Globe size={14} aria-hidden="true" /> reagansoftinnovation.com</a></li>
            <li><a href="https://wa.me/256772514889" target="_blank" rel="noopener noreferrer"><Phone size={14} aria-hidden="true" /> +256 772 514 889 <small>(MTN)</small></a></li>
            <li><a href="https://wa.me/256730314979" target="_blank" rel="noopener noreferrer"><Phone size={14} aria-hidden="true" /> +256 730 314 979 <small>(Airtel)</small></a></li>
          </ul>
        </div>
      </Container>

      <div className="site-footer__bottom">
        <Container className="site-footer__bottom-inner">
          <p>&copy; {year} Iganga School of Nursing and Midwifery. All rights reserved.</p>
          <nav className="site-footer__legal" aria-label="Legal and help">
            <Link to="/privacy">Privacy</Link>
            <Link to="/cookies">Cookies</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/accessibility">Accessibility</Link>
            <Link to="/disclaimer">Disclaimer</Link>
            <Link to="/faq">FAQ</Link>
          </nav>
          <p className="site-footer__bottom-motto">Chosen to Serve.</p>
        </Container>
      </div>
    </footer>
  );
}


