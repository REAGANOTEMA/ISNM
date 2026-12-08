import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/pages/PageHero';
import { media, phpUrl } from '@/utils/media';

export default function OrganogramPage() {
  const src = phpUrl('organogram.php?legacy=1');
  return (
    <>
      <PageHero
        eyebrow="Leadership & Structure"
        title="ISNM Organogram"
        subtitle="The institutional governance and reporting structure of Iganga School of Nursing and Midwifery."
        image={media('images/guets-official.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Organogram' }]}
      />
      <section className="section section--white" style={{ paddingTop: 0 }}>
        <Container>
          <div style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 12px 40px rgba(13,22,66,0.10)', background: '#0a0e1f', minHeight: '75vh' }}>
            <iframe
              title="ISNM Organogram"
              src={src}
              style={{ width: '100%', minHeight: '80vh', border: 0, display: 'block', background: '#0a0e1f' }}
              loading="lazy"
            />
          </div>
        </Container>
      </section>
    </>
  );
}
