import { BookOpen, Building2, Monitor, FlaskConical } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { media } from '@/utils/media';
import { Link } from 'react-router-dom';

const FACILITIES = [
  {
    title: 'Classrooms',
    copy: 'Modern, spacious classrooms designed for comfortable and interactive learning.',
    image: media('images/classes.JPG'),
    alt: 'ISNM teaching classroom',
    icon: <Building2 size={20} />,
  },
  {
    title: 'Computer Lab',
    copy: 'A fully equipped computer laboratory with high-speed internet for digital learning.',
    image: media('images/computer-students.jpeg'),
    alt: 'Students working in the ISNM computer laboratory',
    icon: <Monitor size={20} />,
  },
  {
    title: 'Library',
    copy: 'A well-stocked library with extensive medical reference materials and quiet study areas.',
    image: media('images/revision-library.jpg'),
    alt: 'The ISNM revision library',
    icon: <BookOpen size={20} />,
  },
  {
    title: 'Skills Lab',
    copy: 'Hands-on clinical simulation equipment for safe, practical nursing and midwifery training.',
    image: media('images/skills-lab-nurses.jpeg'),
    alt: 'Nursing students in the ISNM skills laboratory',
    icon: <FlaskConical size={20} />,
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
              <Link className={`facility-card${facility.image ? '' : ' facility-card--plain'}`} to="/facilities">
                <div className="facility-card__media">
                  {facility.image ? (
                    <img src={facility.image} alt={facility.alt} loading="lazy" decoding="async" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
                  ) : (
                    <span className="facility-card__glyph" aria-hidden="true">{facility.icon}</span>
                  )}
                </div>
                <div className="facility-card__body">
                  <span className="facility-card__icon" aria-hidden="true">{facility.icon}</span>
                  <h3>{facility.title}</h3>
                  <p>{facility.copy}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
