import type { ReactNode } from 'react';
import { Container } from '@/components/common/Container';

interface CtaBandProps {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  image?: string;
  actions: ReactNode;
}

export function CtaBand({ eyebrow, title, children, image, actions }: CtaBandProps) {
  return (
    <section className={`cta-band${image ? ' cta-band--image' : ''}`}>
      {image ? <div className="cta-band__media" style={{ backgroundImage: `url(${image})` }} aria-hidden="true" /> : null}
      <div className="cta-band__veil" aria-hidden="true" />
      <Container className="cta-band__inner">
        {eyebrow ? <p className="eyebrow eyebrow--light">{eyebrow}</p> : null}
        <h2 className="cta-band__title">{title}</h2>
        {children ? <div className="cta-band__text">{children}</div> : null}
        <div className="cta-band__actions">{actions}</div>
      </Container>
    </section>
  );
}
