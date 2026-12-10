import { useMemo, useState } from 'react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SITE_IMAGES } from '@/content/siteImages';
import { SmartImage } from '@/components/common/SmartImage';
import { media } from '@/utils/media';

const CATS = ['all','campus','students','graduation','leadership','facilities','documents'] as const;
type Cat = typeof CATS[number];

export function GalleryPreviewSection() {
  const [active, setActive] = useState<Cat>('all');
  const items = useMemo(() => {
    const preferred = [
      'diploma-graduates-on-gown-use-it-for-hero.jpg',
      'certificate-students-good-for-hero-andsome-pages-as-well.jpg',
      'general-overview.jpeg',
      'guets-official.jpg',
      'students-in-class.jpg',
      'nursing-skills-practice.jpeg',
      'staffs-meeting4.jpg',
      'graduation-celebrations.jpg',
    ];
    const pool = SITE_IMAGES.filter((i) => ['campus','students','graduation','leadership','facilities'].includes(i.category));
    const source = active === 'all' ? pool : pool.filter((i) => i.category === active);
    const ranked = [...source].sort((a,b)=>{
      const ai = preferred.findIndex((n)=>a.src.endsWith('/'+n));
      const bi = preferred.findIndex((n)=>b.src.endsWith('/'+n));
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
    return ranked.slice(0, 8);
  }, [active]);

  return (
    <section className="section gallery-preview" id="gallery">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Campus Moments" title="Life at ISNM" subtitle="A focused glimpse of campus life, training, and leadership. Explore the full gallery for more." align="center" />
        </Reveal>
        <div className="gallery-preview__filters" aria-label="Gallery filters">
          {CATS.filter((c) => c !== 'documents').map((c) => (
            <button key={c} type="button" className={`gallery-preview__filter${active===c?' is-active':''}`} onClick={() => setActive(c)}>{c}</button>
          ))}
        </div>
        <div className="gallery-preview__grid">
          {items.map((img, idx) => (
            <Reveal key={img.src} delay={idx * 40} className={`gallery-preview__item ${idx === 0 ? 'is-wide' : ''}`}>
              <figure className="gallery-preview__card">
                <SmartImage src={media(img.src)} alt={img.alt} />
                <figcaption><span>{img.category}</span><strong>{img.alt}</strong></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="gallery-preview__cta" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button to="/gallery" variant="outline">View Full Gallery</Button>
          <Button to="/about" variant="ghost">About ISNM</Button>
          <Button to="/contact" variant="ghost">Contact Us</Button>
        </div>
      </Container>
    </section>
  );
}
