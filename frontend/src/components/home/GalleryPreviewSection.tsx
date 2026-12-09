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
    const pool = SITE_IMAGES.filter(i => ['campus','students','graduation','leadership','facilities','documents'].includes(i.category));
    const filtered = active === 'all' ? pool : pool.filter(i => i.category === active);
    return filtered.slice(0, 12);
  }, [active]);

  return (
    <section className="section gallery-preview" id="gallery">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Campus Moments" title="Life at ISNM in Pictures" subtitle="Real moments from our classrooms, clinical training, leadership, and graduation celebrations." align="center" />
        </Reveal>
        <div className="gallery-preview__filters" aria-label="Gallery filters">
          {CATS.map((c) => (
            <button key={c} type="button" className={`gallery-preview__filter${active===c?' is-active':''}`} onClick={() => setActive(c)}>{c}</button>
          ))}
        </div>
        <div className="gallery-preview__grid">
          {items.map((img, idx) => (
            <Reveal key={img.src} delay={idx * 40} className={`gallery-preview__item ${idx % 7 === 0 ? 'is-wide' : ''}`}>
              <figure className="gallery-preview__card">
                <SmartImage src={media(img.src)} alt={img.alt} />
                <figcaption><span>{img.category}</span><strong>{img.alt}</strong></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="gallery-preview__cta"><Button to="/gallery" variant="outline">View Full Gallery</Button></div>
      </Container>
    </section>
  );
}
