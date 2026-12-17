import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, GraduationCap, Pause, Play } from 'lucide-react';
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
  const pool = SITE_IMAGES.filter((i) => isGalleryPhoto(i) && ['campus', 'students', 'graduation', 'facilities', 'leadership'].includes(i.category));
  const picked = preferred
    .map((name) => pool.find((i) => i.src.endsWith('/' + name)))
    .filter((v): v is (typeof pool)[number] => Boolean(v));
  const extras = pool.filter((i) => i.cinematic && !picked.includes(i));
  const list = [...picked, ...extras].slice(0, 8);
  return list.map((img) => ({ src: media(img.src), alt: img.alt }));
})();

const SLIDES = [
  { kicker: 'Chosen to Serve', title: 'Training Healers.', accent: 'Saving Lives.', copy: 'Compassionate nursing and midwifery education in Iganga, Uganda — grounded in discipline, skill, and service.' },
  { kicker: 'Academic Excellence', title: 'Learn with Purpose.', accent: 'Serve with Skill.', copy: 'Strong teaching, clinical practice, and professional formation for the next generation of health workers.' },
  { kicker: 'A Disciplined Mind for Health Action', title: 'Prepared for Practice.', accent: 'Ready to Serve.', copy: 'Real training, real clinical exposure, and real community impact across Uganda.' },
];

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    if (reducedMotion || paused || HERO_IMAGES.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % HERO_IMAGES.length), 5600);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  const slide = SLIDES[index % SLIDES.length];
  const go = (dir: 1 | -1) => setIndex((current) => (current + dir + HERO_IMAGES.length) % HERO_IMAGES.length);

  return (
    <section className="hero" aria-label="Welcome to Iganga School of Nursing and Midwifery" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero__media" aria-hidden="true">
        {HERO_IMAGES.map((img, position) => (
          <img key={img.src} src={img.src} alt="" className={`hero__img${position === index ? ' is-active' : ''}`} loading={position === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={position === 0 ? 'high' : 'auto'} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        ))}
        <div className="hero__veil" />
      </div>
      <div className="hero__ambient" aria-hidden="true">
        <span className="hero__orb hero__orb--a" />
        <span className="hero__orb hero__orb--b" />
        <span className="hero__gridlines" />
        <span className="hero__beam" />
      </div>

      <Container className="hero__content">
        <p className="hero__eyebrow"><span className="hero__eyebrow-dot" aria-hidden="true" />Ministry of Education &amp; Sports | Uganda Nurses and Midwives Council</p>
        <div className={`hero__story${reducedMotion ? '' : ' is-animated'}`} key={index}>
          <p className="hero__kicker">{slide.kicker}</p>
          <h1 className="hero__title">{slide.title}<span>{slide.accent}</span></h1>
          <p className="hero__copy">{slide.copy}</p>
        </div>
        <div className="hero__actions">
          <Button to="/admissions" variant="gold" size="lg" icon={<ArrowRight size={18} />}>Apply Now</Button>
          <Button to="/programs" variant="glass" size="lg" icon={<GraduationCap size={18} />}>Explore Programs</Button>
        </div>
        <div className="hero__trust" aria-label="Key highlights">
          <span>Registered &amp; Accredited</span>
          <span>Clinical Training Partners</span>
          <span>Student-Centered Learning</span>
        </div>
      </Container>

      <div className="hero__controls" aria-label="Hero slideshow controls">
        <button type="button" className="hero__slide-btn" onClick={() => go(-1)} aria-label="Previous slide"><ChevronLeft size={18} /></button>
        <button type="button" className="hero__slide-btn" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={paused}>
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
        <button type="button" className="hero__slide-btn" onClick={() => go(1)} aria-label="Next slide"><ChevronRight size={18} /></button>
        <div className="hero__dots">
          {HERO_IMAGES.map((_, i) => (
            <button key={i} type="button" className={`hero__dot${i === index ? ' is-active' : ''}`} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
