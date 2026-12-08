import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, media } from '@/utils/media';
import { SITE_IMAGES } from '@/content/siteImages';
import { useMemo, useState } from 'react';

const CATS = ['all','campus','students','graduation','leadership','facilities','documents','branding','partners'] as const;
type Cat = typeof CATS[number];
const LINKS = [
  { title: 'Facilities', text: 'Tour the spaces where theory becomes practical skill.', href: '/facilities' },
  { title: 'Student Life', text: 'Discover hostel, welfare, clubs and community life.', href: '/student-life' },
  { title: 'Events', text: 'Find the ceremonies and gatherings that bring us together.', href: '/events' },
];

export default function GalleryPage() {
  const [cat, setCat] = useState<Cat>('all');
  const items = useMemo(() => SITE_IMAGES.filter(i => cat==='all' ? true : i.category===cat), [cat]);
  return (
    <>
      <PageHero eyebrow="Gallery" title="The story, in pictures." subtitle="Real moments from classrooms, clinical training, leadership, and graduation celebrations at ISNM." image={media('images/general-overview.jpeg')} crumbs={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]} />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Complete visual archive" title="Every moment matters" subtitle="Explore the full ISNM image collection across campus life, academics, leadership, facilities, and celebrations." />
          <div className="gallery-filters">
            {CATS.map(c => <button key={c} type="button" className={`gallery-filter${cat===c?' is-active':''}`} onClick={()=>setCat(c)}>{c}</button>)}
          </div>
          <div className="gallery-grid gallery-grid--masonry">
            {items.map((image, index) => (
              <Reveal key={image.src + index} delay={(index % 6) * 35}>
                <figure className={`gallery-tile ${image.cinematic ? 'gallery-tile--cinematic' : ''}`}>
                  <SmartImage src={media(image.src)} alt={image.alt} />
                  <figcaption className="gallery-tile__caption">
                    <span className="gallery-tile__tag">{image.category}</span>
                    {image.alt}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="See the school in context" title="Explore more" />
          <div className="feature-grid">
            {LINKS.map((link, index) => (
              <Reveal key={link.href} delay={index * 60}>
                <a className="feature-card" href={link.href}>
                  <h3 className="feature-card__title">{link.title}</h3>
                  <p className="feature-card__body">{link.text}</p>
                  <span className="editorial-card__more">Explore <ArrowRight size={14} /></span>
                </a>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand eyebrow="Visit us" title="Visit Iganga School of Nursing and Midwifery" image={asset('about-campus.jpg')} actions={<><Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>Plan your visit</Button><Button href="/admissions" variant="glass">Admissions</Button></>} />
    </>
  );
}
