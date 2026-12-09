import { useEffect, useMemo, useState } from 'react';
import { PageHero } from '@/components/pages/PageHero';
import { Container } from '@/components/common/Container';
import { SmartImage } from '@/components/common/SmartImage';
import { SITE_IMAGES } from '@/content/siteImages';
import { media } from '@/utils/media';

const CATS = ['all','campus','students','graduation','leadership','facilities','documents','branding'] as const;
type Cat = typeof CATS[number];

export default function GalleryPage() {
  const [cat, setCat] = useState<Cat>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const items = useMemo(() => cat === 'all' ? SITE_IMAGES : SITE_IMAGES.filter(i => i.category === cat), [cat]);
  const active = activeIndex === null ? null : items[activeIndex];

  useEffect(() => { setActiveIndex(null); }, [cat]);
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [activeIndex, items.length]);

  return (
    <>
      <PageHero eyebrow="Gallery" title="Life at ISNM." subtitle="Explore moments from our campus, clinical training, leadership, graduation ceremonies, and student life." image="images/students/WhatsApp Image 2026-01-23 at 7.03.19 AM.jpeg" />
      <section className="section">
        <Container>
          <div className="gallery-page__filters" aria-label="Gallery categories">
            {CATS.map(c => <button key={c} type="button" className={`gallery-preview__filter${cat===c?' is-active':''}`} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <p className="gallery-page__count">{items.length} photo{items.length===1?'':'s'}</p>
          <div className="gallery-page__grid">
            {items.map((img, idx) => (
              <button key={img.src} type="button" className="gallery-page__item gallery-page__item--button" onClick={() => setActiveIndex(idx)} aria-label={`Open image: ${img.alt}`}>
                <SmartImage src={media(img.src)} alt={img.alt} />
                <span className="gallery-page__caption"><span>{img.category}</span><strong>{img.alt}</strong></span>
              </button>
            ))}
          </div>
        </Container>
      </section>

      {active && (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={active.alt} onClick={() => setActiveIndex(null)}>
          <div className="gallery-lightbox__panel" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gallery-lightbox__close" onClick={() => setActiveIndex(null)} aria-label="Close image">Ã—</button>
            <button type="button" className="gallery-lightbox__nav gallery-lightbox__nav--prev" onClick={() => setActiveIndex((i) => (i === null ? 0 : (i - 1 + items.length) % items.length))} aria-label="Previous image">â€¹</button>
            <figure className="gallery-lightbox__figure">
              <SmartImage src={media(active.src)} alt={active.alt} className="gallery-lightbox__image" />
              <figcaption className="gallery-lightbox__caption"><span>{active.category}</span><strong>{active.alt}</strong></figcaption>
            </figure>
            <button type="button" className="gallery-lightbox__nav gallery-lightbox__nav--next" onClick={() => setActiveIndex((i) => (i === null ? 0 : (i + 1) % items.length))} aria-label="Next image">â€º</button>
          </div>
        </div>
      )}
    </>
  );
}
