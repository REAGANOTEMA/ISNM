import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/pages/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { phpUrl } from '@/utils/media';

export default function SystemsHomePage() {
  const src = phpUrl('systems_home.php?legacy=1');
  return (
    <>
      <PageHero
        eyebrow="Systems"
        title="ISNM Systems"
        subtitle="Access institutional systems and services."
        image=""
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Systems' }]}
      />
      <section className="section section--white" style={{ paddingTop: 0 }}>
        <Container>
          <Reveal>
            <div style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 12px 40px rgba(13,22,66,0.10)', minHeight: '70vh' }}>
              <iframe
                title="ISNM Systems"
                src={src}
                style={{ width: '100%', minHeight: '75vh', border: 0, display: 'block', background: '#fff' }}
                loading="lazy"
              />
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
