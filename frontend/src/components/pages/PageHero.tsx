import type { ReactNode } from 'react';
import { BadgeCheck, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/common/Container';
import { SmartImage } from '@/components/common/SmartImage';
import { media } from '@/utils/media';

export type PageHeroTone = 'chocolate' | 'medical' | 'green' | 'cream';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
  crumbs?: { label: string; to?: string }[];
  actions?: ReactNode;
  align?: 'left' | 'center';
  tone?: PageHeroTone;
  highlights?: string[];
}

const fallbackPool = [
  'images/general-overview.jpeg',
  'images/students-in-class.jpg',
  'images/skills-lab-nurses.jpeg',
  'images/guets-official.jpg',
  'images/graduation-celebrations.jpg',
  'images/certificate-students-good-for-hero-andsome-pages-as-well.jpg',
].map(media);

const tonePool: PageHeroTone[] = ['chocolate', 'medical', 'green', 'cream'];

function hash(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

function pickFallback(seed: string) {
  return fallbackPool[hash(seed) % fallbackPool.length];
}

function pickTone(seed: string): PageHeroTone {
  return tonePool[hash(seed) % tonePool.length];
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  crumbs,
  actions,
  align = 'left',
  tone,
  highlights,
}: PageHeroProps) {
  const chosen = image
    ? /^(https?:|data:|\/)/i.test(image)
      ? image
      : media(image.startsWith('images/') ? image : `images/${image}`)
    : undefined;
  const bg = chosen || pickFallback(title || 'isnm');
  const heroTone = tone || pickTone(title || 'isnm');

  return (
    <section
      className={`page-hero page-hero--${align} page-hero--tone-${heroTone}${image ? ' has-image' : ''}`}
    >
      <div className="page-hero__media" aria-hidden="true">
        <SmartImage src={bg} alt="" className="page-hero__img" eager sizes="100vw" />
      </div>
      <div className="page-hero__veil" aria-hidden="true" />
      <div className="page-hero__ambient" aria-hidden="true">
        <span className="page-hero__orb page-hero__orb--a" />
        <span className="page-hero__orb page-hero__orb--b" />
        <span className="page-hero__grid" />
        <span className="page-hero__frame" />
      </div>
      <Container className="page-hero__inner">
        {crumbs && crumbs.length > 0 ? (
          <nav className="page-hero__crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="page-hero__crumb">
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
                {index < crumbs.length - 1 ? <ChevronRight size={14} aria-hidden="true" /> : null}
              </span>
            ))}
          </nav>
        ) : null}
        {eyebrow ? <p className="eyebrow eyebrow--light">{eyebrow}</p> : null}
        <h1 className="page-hero__title">{title}</h1>
        {subtitle ? <p className="page-hero__subtitle">{subtitle}</p> : null}
        {actions ? <div className="page-hero__actions">{actions}</div> : null}
        {highlights && highlights.length > 0 ? (
          <ul className="page-hero__chips">
            {highlights.map((item) => (
              <li key={item} className="page-hero__chip">
                <BadgeCheck size={15} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
    </section>
  );
}
