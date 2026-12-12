import { ArrowRight, Award, Stethoscope, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';

const FEATURES = [
  {
    icon: <Award size={24} />,
    title: 'Accredited Programs',
    copy: 'Registered with the Ministry of Education & Sports and the Uganda Nurses and Midwives Council, with programmes built for real clinical practice.',
    href: '/programs',
    linkLabel: 'View programs',
  },
  {
    icon: <Users size={24} />,
    title: 'Dedicated Faculty',
    copy: 'Students learn from experienced healthcare professionals and educators committed to discipline, competence and compassionate care.',
    href: '/about',
    linkLabel: 'Meet our leadership',
  },
  {
    icon: <Stethoscope size={24} />,
    title: 'Clinical Placement',
    copy: 'Hands-on training through partner hospitals and healthcare facilities, giving students supervised practical experience.',
    href: '/clinical-training',
    linkLabel: 'Clinical training',
  },
];

export function WhySection() {
  return (
    <section className="section why" aria-labelledby="why-title">
      <Container>
        <SectionHeading
          eyebrow="Why choose ISNM"
          title="A learning environment built for healthcare excellence"
          subtitle="Academic rigour, practical training and a culture of service shape every student journey."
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
                <Link to={feature.href} className="why-card__link">
                  {feature.linkLabel} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
