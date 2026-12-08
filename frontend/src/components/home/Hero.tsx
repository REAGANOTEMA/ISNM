import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, GraduationCap, UserRound } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { media } from '@/utils/media';

const HERO_IMAGES = [
  { src: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'), alt: 'ISNM diploma graduates in gowns' },
  { src: media('images/certificate-students-good-for-hero-andsome-pages-as-well.jpg'), alt: 'ISNM certificate students celebrating' },
  { src: media('images/graduates-hero2.jpg'), alt: 'ISNM graduates group photo' },
  { src: media('images/graduates-hero3.jpg'), alt: 'ISNM graduates celebrating' },
  { src: media('images/graduation-celebrations.jpg'), alt: 'Graduation celebrations at ISNM' },
  { src: media('images/general-overview.jpeg'), alt: 'ISNM campus overview' },
];

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_IMAGES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  return (
    <section
      className="hero"
      aria-label="Welcome to Iganga School of Nursing and Midwifery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hero__media" aria-hidden="true">
        {HERO_IMAGES.map((img, position) => (
          <img
            key={img.src}
            src={img.src}
            alt=""
            className={`hero__img${position === index ? ' is-active' : ''}`}
            loading={position === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        ))}
        <div className="hero__veil" />
      </div>

      <Container className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__eyebrow-dot" aria-hidden="true" />
          Registered with the Ministry of Education &amp; Sports and Uganda Nurses and Midwives Council
        </p>

        <h1 className="hero__title">
          Training Healers.
          <span>Saving Lives.</span>
        </h1>

        <p className="hero__motto">&ldquo;Chosen to Serve&rdquo; &mdash; based on a disciplined mind for health action.</p>

        <p className="hero__copy">
          A premier nursing and midwifery institution in Iganga, Uganda, shaping compassionate,
          competent healthcare professionals through rigorous academics, clinical excellence and
          disciplined practice.
        </p>

        <div className="hero__actions">
          <Button href="/admissions" variant="gold" size="lg" icon={<ArrowRight size={18} />}>
            Apply Now
          </Button>
          <Button href="/programs" variant="glass" size="lg" icon={<GraduationCap size={18} />}>
            Explore Programs
          </Button>
          <Button href="/login?type=student" variant="ghost" size="lg" icon={<UserRound size={18} />}>
            Student Portal
          </Button>
        </div>

        <dl className="hero__stats">
          <div>
            <dt>Years of excellence</dt>
            <dd>15+</dd>
          </div>
          <div>
            <dt>Graduates</dt>
            <dd>3000+</dd>
          </div>
          <div>
            <dt>Midwifery pass rate</dt>
            <dd>100%</dd>
          </div>
        </dl>
      </Container>

      <div className="hero__dots" role="tablist" aria-label="Campus highlights">
        {HERO_IMAGES.map((img, position) => (
          <button
            key={img.src}
            type="button"
            role="tab"
            aria-selected={position === index}
            aria-label={`Show highlight ${position + 1}`}
            className={`hero__dot${position === index ? ' is-active' : ''}`}
            onClick={() => setIndex(position)}
          />
        ))}
      </div>

      <a className="hero__scroll" href="#stats" aria-label="Scroll to statistics">
        <span>Explore</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
