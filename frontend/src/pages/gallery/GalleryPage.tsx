import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { GALLERY } from '@/data/gallery';
import { asset } from '@/utils/media';

const LINKS = [
  { title: 'Facilities', text: 'Tour the spaces where theory becomes practical skill.', href: '/facilities' },
  { title: 'Student Life', text: 'Discover hostel, welfare, clubs and community life.', href: '/student-life' },
  { title: 'Events', text: 'Find the ceremonies and gatherings that bring us together.', href: '/events' },
];

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="The story, in pictures."
        subtitle="Moments worth remembering — through the year at Iganga School of Nursing and Midwifery."
        image={asset('hero-1.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Recently published photos"
            title="Through the year"
            subtitle="Graduation, skills practice, classroom learning and the everyday life of our campus community."
          />
          <div className="gallery-grid">
            {GALLERY.map((image, index) => (
              <Reveal key={image.src} delay={(index % 4) * 50}>
                <figure className="gallery-tile">
                  <SmartImage src={image.src} alt={image.alt} />
                  <figcaption className="gallery-tile__caption">
                    {image.caption}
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
                  <span className="editorial-card__more">
                    Explore <ArrowRight size={14} />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Visit us"
        title="Visit Iganga School of Nursing and Midwifery"
        image={asset('about-campus.jpg')}
        actions={
          <>
            <Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Plan your visit
            </Button>
            <Button href="/admissions" variant="glass">Admissions</Button>
          </>
        }
      />
    </>
  );
}
