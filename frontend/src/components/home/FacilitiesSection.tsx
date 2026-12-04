import { BookOpen, Building2, Monitor, Utensils } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { asset, phpUrl } from '@/utils/media';

const FACILITIES = [
  {
    title: 'Classrooms',
    copy: 'Modern, spacious classrooms designed for comfortable and interactive learning.',
    image: asset('facilities-class.jpg'),
    alt: 'ISNM teaching classroom',
    icon: <Building2 size={20} />,
  },
  {
    title: 'Computer Lab',
    copy: 'A fully equipped computer laboratory with high-speed internet for digital learning.',
    image: asset('facilities-computer.jpg'),
    alt: 'Students working in the ISNM computer laboratory',
    icon: <Monitor size={20} />,
  },
  {
    title: 'Library',
    copy: 'A well-stocked library with extensive medical reference materials and quiet study areas.',
    image: asset('facilities-library.jpg'),
    alt: 'The ISNM revision library',
    icon: <BookOpen size={20} />,
  },
  {
    title: 'Dining Hall',
    copy: 'A spacious multi-purpose hall seating 300 students for dining, gatherings and events.',
    image: null,
    alt: '',
    icon: <Utensils size={20} />,
  },
];

export function FacilitiesSection() {
  return (
    <section className="section facilities" aria-labelledby="facilities-title">
      <Container>
        <SectionHeading
          eyebrow="Our campus"
          title="Spaces Built for Practice"
          subtitle="Modern infrastructure that supports rigorous learning and a strong student community."
          id="facilities-title"
        />

        <div className="facilities__grid">
          {FACILITIES.map((facility, position) => (
            <Reveal key={facility.title} delay={position * 80}>
              <a className={`facility-card${facility.image ? '' : ' facility-card--plain'}`} href={phpUrl('facilities.php')}>
                <div className="facility-card__media">
                  {facility.image ? (
                    <img src={facility.image} alt={facility.alt} loading="lazy" decoding="async" />
                  ) : (
                    <span className="facility-card__glyph" aria-hidden="true">{facility.icon}</span>
                  )}
                </div>
                <div className="facility-card__body">
                  <span className="facility-card__icon" aria-hidden="true">{facility.icon}</span>
                  <h3>{facility.title}</h3>
                  <p>{facility.copy}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
