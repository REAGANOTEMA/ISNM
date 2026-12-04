import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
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
  GraduationCap,
  ArrowRight,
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
  { label: 'Staff Login', href: phpUrl('staff-login.php') },
  { label: 'Student Login', href: phpUrl('student-login.php') },
  { label: 'Donate', href: '/donate' },
  { label: 'Volunteer', href: '/volunteer' },
  { label: 'Contact', href: '/contact' },
  { label: 'Organogram', href: phpUrl('organogram.php') },
];

const isAppRoute = (href: string): boolean =>
  href.startsWith('/') && !href.startsWith('/ISNM/') && !/^https?:/i.test(href);

function FootLink({ href, children }: { href: string; children: ReactNode }) {
  return isAppRoute(href) ? <Link to={href}>{children}</Link> : <a href={href}>{children}</a>;
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__stripe" aria-hidden="true" />
      <Container className="site-footer__grid">
        <div className="site-footer__brand">
          <img src={media('images/school-logo.png')} alt="ISNM logo" width={72} height={72} className="site-footer__logo" />
          <h2>Iganga School of Nursing &amp; Midwifery</h2>
          <p className="site-footer__motto">“Chosen to Serve” — a disciplined mind for health action.</p>
          <ul className="site-footer__contact">
            <li><MapPin size={16} aria-hidden="true" /> P.O. Box 418, Iganga, Uganda</li>
            <li><Phone size={16} aria-hidden="true" /> 0782 990 403 · 0782 633 253 · 0753 393 340</li>
            <li>
              <MessageCircle size={16} aria-hidden="true" />{' '}
              <a href="https://wa.me/256784341555" target="_blank" rel="noopener noreferrer">+256 784 341 555 (WhatsApp)</a>
            </li>
            <li><Mail size={16} aria-hidden="true" /> <a href="mailto:iganganursingschool@gmail.com">iganganursingschool@gmail.com</a></li>
            <li>
              <Globe size={16} aria-hidden="true" />{' '}
              <a href="https://igangaschoolofnursingandmidwifery.ac.ug" target="_blank" rel="noopener noreferrer">
                igangaschoolofnursingandmidwifery.ac.ug
              </a>
            </li>
          </ul>
          <div className="site-footer__social">
            <a href="https://www.facebook.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
            <a href="https://twitter.com/iganganursing" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><Twitter size={18} /></a>
            <a href="https://www.instagram.com/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="https://www.linkedin.com/company/igangaschoolofnursing" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>
          </div>
        </div>

        <nav className="site-footer__col" aria-label="Explore ISNM">
          <h3>Explore ISNM</h3>
          <ul>
            {EXPLORE.map((item) => (
              <li key={item.href}><a href={item.href}>{item.label}</a></li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Quick access">
          <h3>Quick Access</h3>
          <ul>
            {PORTALS.map((item) => (
              <li key={item.href}><a href={item.href}>{item.label}</a></li>
            ))}
          </ul>
          <Link to="/" className="site-footer__home"><ArrowRight size={15} /> Homepage</Link>
        </nav>

        <div className="site-footer__col site-footer__developer">
          <h3>Designed &amp; Developed by</h3>
          <a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer" className="site-footer__devname">
            <GraduationCap size={18} /> ReaganSoft Innovation Limited
          </a>
          <p>Building reliable digital systems for Uganda&apos;s institutions.</p>
          <ul>
            <li><a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer">reagansoftinnovation.com</a></li>
            <li><a href="https://wa.me/256772514889" target="_blank" rel="noopener noreferrer">MTN · +256 772 514 889</a></li>
            <li><a href="https://wa.me/256730314979" target="_blank" rel="noopener noreferrer">Airtel · +256 730 314 979</a></li>
          </ul>
          <a className="site-footer__support" href="https://wa.me/256772514889" target="_blank" rel="noopener noreferrer">
            <MessageCircle size={16} /> Contact developer support
          </a>
        </div>
      </Container>

      <div className="site-footer__bottom">
        <Container className="site-footer__bottom-inner">
          <p>© {year} Iganga School of Nursing and Midwifery. All rights reserved.</p>
          <p className="site-footer__bottom-motto">Training Healers. Saving Lives.</p>
          <p>
            Designed &amp; developed by{' '}
            <a href="https://reagansoftinnovation.com" target="_blank" rel="noopener noreferrer">ReaganSoft Innovation Limited</a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
