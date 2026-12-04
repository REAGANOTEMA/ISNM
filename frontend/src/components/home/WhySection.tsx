import { Award, Stethoscope, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { phpUrl } from '@/utils/media';

const FEATURES = [
  {
    icon: <Award size={24} />,
    title: 'Accredited Programs',
    copy: 'Fully accredited by the Uganda Nurses and Midwives Council and the Ministry of Education & Sports.',
    href: phpUrl('programs.php'),
    linkLabel: 'View programs',
  },
  {
    icon: <Users size={24} />,
    title: 'Expert Faculty',
    copy: 'Learn from experienced healthcare professionals and dedicated educators committed to every student.',
    href: phpUrl('about.php'),
    linkLabel: 'Meet our team',
  },
  {
    icon: <Stethoscope size={24} />,
    title: 'Clinical Placement',
    copy: 'Hands-on training at 6+ major hospitals and healthcare facilities across Uganda.',
    href: phpUrl('clinical-training.php'),
    linkLabel: 'Clinical training',
  },
];

export function WhySection() {
  return (
    <section className="section why" aria-labelledby="why-title">
      <Container>
        <SectionHeading
          eyebrow="Why choose us"
          title="Why Choose ISNM?"
          subtitle="Discover what makes us the preferred choice for healthcare education in Uganda."
          tone="light"
          id="why-title"
        />

        <div className="why__grid">
          {FEATURES.map((feature, position) => (
            <Reveal key={feature.title} delay={position * 90}>
              <article className="why-card">
                <span className="why-card__icon" aria-hidden="true">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.copy}</p>
                <a href={feature.href} className="why-card__link">
                  {feature.linkLabel} <span aria-hidden="true">→</span>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
