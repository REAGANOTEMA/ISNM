import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, GraduationCap, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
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

const SLIDES = [
  { kicker: 'Chosen to Serve', title: 'Training Healers.', accent: 'Saving Lives.', copy: 'Compassionate nursing and midwifery education in Iganga, Uganda.', to: '/admissions', linkLabel: 'Apply Now' },
  { kicker: 'Academic Excellence', title: 'Learn with Purpose.', accent: 'Serve with Skill.', copy: 'Strong teaching, clinical practice, and professional discipline.', to: '/programs', linkLabel: 'Explore Programs' },
  { kicker: 'A Disciplined Mind for Health Action', title: 'Prepared for Practice.', accent: 'Ready to Serve.', copy: 'Real training for real community health impact.', to: '/clinical-training', linkLabel: 'Clinical Training' },
];

const QUICK_LINKS = [
  { label: 'Apply', to: '/admissions' },
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'History', to: '/history' },
  { label: 'Programs', to: '/programs' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'News', to: '/news' },
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Student Life', to: '/student-life' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Clinical Training', to: '/clinical-training' },
  { label: 'Partnerships', to: '/partnerships' },
  { label: 'Resources', to: '/resources' },
  { label: 'Donate', to: '/donate' },
  { label: 'Volunteer', to: '/volunteer' },
  { label: 'Organogram', to: '/organogram' },
  { label: 'Portal', to: '/portal' },
  { label: 'Systems', to: '/systems' },
  { label: 'Contact', to: '/contact' },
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
    }, 5200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  const slide = SLIDES[index % SLIDES.length];

  return (
    <section className="hero" aria-label="Welcome to Iganga School of Nursing and Midwifery" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero__media" aria-hidden="true">
        {HERO_IMAGES.map((img, position) => (
          <img key={img.src} src={img.src} alt="" className={`hero__img${position === index ? ' is-active' : ''}`} loading={position === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={position === 0 ? 'high' : 'auto'} onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display='none';}} />
        ))}
        <div className="hero__veil" />
      </div>
      <div className="hero__ambient" aria-hidden="true"><span className="hero__orb hero__orb--a" /><span className="hero__orb hero__orb--b" /><span className="hero__gridlines" /></div>

      <Container className="hero__content">
        <p className="hero__eyebrow"><span className="hero__eyebrow-dot" aria-hidden="true" />Ministry of Education &amp; Sports | Uganda Nurses and Midwives Council</p>
        <div className={`hero__story${reducedMotion ? '' : ' is-animated'}`} key={index}>
          <p className="hero__kicker">{slide.kicker}</p>
          <h1 className="hero__title">{slide.title}<span>{slide.accent}</span></h1>
          <p className="hero__copy">{slide.copy}</p>
          <Link to={slide.to} className="hero__slide-link">
            {slide.linkLabel} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="hero__actions">
          <Button to="/admissions" variant="gold" size="lg" icon={<ArrowRight size={18} />}>Apply Now</Button>
          <Button to="/programs" variant="glass" size="lg" icon={<GraduationCap size={18} />}>Explore Programs</Button>
        </div>
        <nav className="hero__quicklinks" aria-label="Quick page links">
          {QUICK_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="hero__quicklink">{item.label}</Link>
          ))}
        </nav>
      </Container>

      <div className="hero__controls">
        <button type="button" className="hero__control" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
        <div className="hero__dots" role="tablist" aria-label="Campus highlights">
          {HERO_IMAGES.map((img, position) => (
            <button key={img.src} type="button" role="tab" aria-selected={position === index} aria-label={`Show highlight ${position + 1}`} className={`hero__dot${position === index ? ' is-active' : ''}`} onClick={() => setIndex(position)} />
          ))}
        </div>
      </div>
      <a className="hero__scroll" href="#stats" aria-label="Scroll to statistics"><span>Explore</span><i aria-hidden="true" /></a>
    </section>
  );
}
