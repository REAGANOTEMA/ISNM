import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, GraduationCap, UserRound } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { media } from '@/utils/media';
import { SITE_IMAGES, isGalleryPhoto } from '@/content/siteImages';

const preferred = [
  'diploma-graduates-on-gown-use-it-for-hero.jpg',
  'certificate-students-good-for-hero-andsome-pages-as-well.jpg',
  'graduates-hero2.jpg',
  'general-overview.jpeg',
  'students-in-class.jpg',
  'skills-lab-nurses.jpeg',
  'graduation-celebrations.jpg',
  'school.JPG',
];
const HERO_IMAGES = (() => {
  const pool = SITE_IMAGES.filter((i) => isGalleryPhoto(i) && ['campus','students','graduation','facilities','leadership'].includes(i.category));
  const picked = preferred
    .map((name) => pool.find((i) => i.src.endsWith('/' + name)))
    .filter((v): v is (typeof pool)[number] => Boolean(v));
  const extras = pool.filter((i) => i.cinematic && !picked.includes(i));
  const list = [...picked, ...extras].slice(0, 8);
  return list.map((img) => ({ src: media(img.src), alt: img.alt }));
})();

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
    }, 4800);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  return (
    <section className="hero" aria-label="Welcome to Iganga School of Nursing and Midwifery" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero__media" aria-hidden="true">
        {HERO_IMAGES.map((img, position) => (
          <img key={img.src} src={img.src} alt="" className={`hero__img${position === index ? ' is-active' : ''}`} loading={position === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={position === 0 ? 'high' : 'auto'}  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
        ))}
        <div className="hero__veil" />
      </div>
      <div className="hero__ambient" aria-hidden="true"><span className="hero__orb hero__orb--a" /><span className="hero__orb hero__orb--b" /><span className="hero__gridlines" /></div>

      <Container className="hero__content">
        <p className="hero__eyebrow"><span className="hero__eyebrow-dot" aria-hidden="true" />Registered with the Ministry of Education &amp; Sports and Uganda Nurses and Midwives Council</p>
        <h1 className="hero__title">Training Healers.<span>Saving Lives.</span></h1>
        <p className="hero__motto">&ldquo;Chosen to Serve&rdquo; &mdash; based on a disciplined mind for health action.</p>
        <p className="hero__copy">A premier nursing and midwifery institution in Iganga, Uganda, shaping compassionate, competent healthcare professionals through rigorous academics, clinical excellence and disciplined practice.</p>
        <div className="hero__actions">
          <Button href="/admissions" variant="gold" size="lg" icon={<ArrowRight size={18} />}>Apply Now</Button>
          <Button href="/programs" variant="glass" size="lg" icon={<GraduationCap size={18} />}>Explore Programs</Button>
          <Button href="/login?type=student" variant="ghost" size="lg" icon={<UserRound size={18} />}>Student Portal</Button>
        </div>
        <dl className="hero__stats">
          <div><dt>Years of excellence</dt><dd>15+</dd></div>
          <div><dt>Graduates</dt><dd>3000+</dd></div>
          <div><dt>Midwifery pass rate</dt><dd>100%</dd></div>
        </dl>
        <div className="hero__ticker" aria-label="Highlights">
          <div className="hero__ticker-track">
            {['Admissions Open','UNMEB Licensed','Clinical Excellence','Modern Skills Labs','Compassionate Care','Real Clinical Practice','Admissions Open','UNMEB Licensed','Clinical Excellence','Modern Skills Labs','Compassionate Care','Real Clinical Practice'].map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>
      </Container>

      <div className="hero__dots" role="tablist" aria-label="Campus highlights">
        {HERO_IMAGES.map((img, position) => (
          <button key={img.src} type="button" role="tab" aria-selected={position === index} aria-label={`Show highlight ${position + 1}`} className={`hero__dot${position === index ? ' is-active' : ''}`} onClick={() => setIndex(position)} />
        ))}
      </div>
      <a className="hero__scroll" href="#stats" aria-label="Scroll to statistics"><span>Explore</span><i aria-hidden="true" /></a>
    </section>
  );
}
