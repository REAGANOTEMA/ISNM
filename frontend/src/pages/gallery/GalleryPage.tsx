import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHero } from '@/components/pages/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Container } from '@/components/common/Container';
import { SmartImage } from '@/components/common/SmartImage';
import { SITE_IMAGES, GALLERY_CATEGORIES, isGalleryPhoto } from '@/content/siteImages';
import { media } from '@/utils/media';

type Cat = typeof GALLERY_CATEGORIES[number];

function normalizeSrc(src: string) {
  return src.replace(/\\/g, '/').trim().toLowerCase();
}

function normalizeLabel(s: string) {
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}

export default function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const initial = (params.get('category') || 'all').toLowerCase();
  const [cat, setCat] = useState<Cat>(GALLERY_CATEGORIES.includes(initial as Cat) ? (initial as Cat) : 'all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const unique = useMemo(() => {
    const seenSrc = new Set<string>();
    const seenAlt = new Set<string>();
    return SITE_IMAGES.filter(isGalleryPhoto).filter((img) => {
      const key = normalizeSrc(img.src);
      const altKey = normalizeLabel(img.alt);
      if (seenSrc.has(key) || seenAlt.has(altKey)) return false;
      seenSrc.add(key);
      seenAlt.add(altKey);
      return true;
    });
  }, []);

  const items = useMemo(() => (cat === 'all' ? unique : unique.filter((i) => i.category === cat)), [cat, unique]);
  const active = activeIndex === null ? null : items[activeIndex];

  useEffect(() => { setActiveIndex(null); }, [cat]);
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (cat === 'all') next.delete('category'); else next.set('category', cat);
    setParams(next, { replace: true });
  }, [cat]); // eslint-disable-line react-hooks/exhaustive-deps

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
      <PageHero
        eyebrow="Gallery"
        title="Life at ISNM."
        subtitle="Explore authentic moments from our campus, clinical training, leadership, graduation ceremonies, and student life."
        image="images/general-overview.jpeg"
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]}
      />
      <section className="section section--cream gallery-page">
        <Container>
          <Reveal>
            <div className="gallery-page__intro">
              <p className="eyebrow">Campus Moments</p>
              <h2 className="gallery-page__title">A visual story of care, discipline, and excellence</h2>
              <p className="gallery-page__lead">Every image reflects real ISNM learning, service, and community. Select a category to explore.</p>
            </div>
            <div className="gallery-page__filters" aria-label="Gallery categories">
              {GALLERY_CATEGORIES.map((c) => (
                <button key={c} type="button" className={`gallery-preview__filter${cat===c?' is-active':''}`} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>
            <p className="gallery-page__count">{items.length} photo{items.length===1?'':'s'}{cat !== 'all' ? ` in ${cat}` : ''}</p>
            <div className="gallery-page__grid">
              {items.map((img, idx) => (
                <button key={img.src} type="button" className="gallery-page__item gallery-page__item--button" onClick={() => setActiveIndex(idx)} aria-label={`Open image: ${img.alt}`}>
                  <SmartImage src={media(img.src)} alt={img.alt} />
                  <span className="gallery-page__caption"><span>{img.category}</span><strong>{img.alt}</strong></span>
                </button>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {active && (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={active.alt} onClick={() => setActiveIndex(null)}>
          <div className="gallery-lightbox__panel" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gallery-lightbox__close" onClick={() => setActiveIndex(null)} aria-label="Close image" title="Close (Esc)">&times;</button>
            <button type="button" className="gallery-lightbox__nav gallery-lightbox__nav--prev" onClick={() => setActiveIndex((i) => (i === null ? 0 : (i - 1 + items.length) % items.length))} aria-label="Previous image">&#8249;</button>
            <figure className="gallery-lightbox__figure">
              <SmartImage src={media(active.src)} alt={active.alt} className="gallery-lightbox__image" />
              <figcaption className="gallery-lightbox__caption"><span>{active.category}</span><strong>{active.alt}</strong><em>{activeIndex !== null ? `${activeIndex + 1} / ${items.length}` : ''}</em></figcaption>
            </figure>
            <button type="button" className="gallery-lightbox__nav gallery-lightbox__nav--next" onClick={() => setActiveIndex((i) => (i === null ? 0 : (i + 1) % items.length))} aria-label="Next image">&#8250;</button>
          </div>
        </div>
      )}
    </>
  );
}


