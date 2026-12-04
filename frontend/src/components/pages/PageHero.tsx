import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SmartImage } from '@/components/common/SmartImage';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
  crumbs?: { label: string; to?: string }[];
  actions?: ReactNode;
  align?: 'left' | 'center';
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  crumbs,
  actions,
  align = 'left',
}: PageHeroProps) {
  return (
    <section className={`page-hero page-hero--${align}${image ? ' has-image' : ''}`}>
      {image ? (
        <div className="page-hero__media" aria-hidden="true">
          <SmartImage src={image} alt="" className="page-hero__img" eager sizes="100vw" />
        </div>
      ) : null}
      <div className="page-hero__veil" aria-hidden="true" />
      <Container className="page-hero__inner">
        {crumbs && crumbs.length > 0 ? (
          <nav className="page-hero__crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="page-hero__crumb">
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
                <ChevronRight size={13} aria-hidden="true" />
              </span>
            ))}
          </nav>
        ) : null}
        {eyebrow ? <p className="eyebrow eyebrow--light">{eyebrow}</p> : null}
        <h1 className="page-hero__title">{title}</h1>
        {subtitle ? <p className="page-hero__subtitle">{subtitle}</p> : null}
        {actions ? <div className="page-hero__actions">{actions}</div> : null}
      </Container>
    </section>
  );
}
