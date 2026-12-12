import type { ReactNode } from 'react';

interface FeatureCardProps {
  icon?: ReactNode;
  index?: string;
  title: string;
  children: ReactNode;
  tone?: 'light' | 'dark';
}

export function FeatureCard({ icon, index, title, children, tone = 'light' }: FeatureCardProps) {
  return (
    <article className={`feature-card feature-card--${tone}`}>
      {index ? <span className="feature-card__index">{index}</span> : null}
      {icon ? <span className="feature-card__icon" aria-hidden="true">{icon}</span> : null}
      <h3 className="feature-card__title">{title}</h3>
      <div className="feature-card__body">{children}</div>
    </article>
  );
}
