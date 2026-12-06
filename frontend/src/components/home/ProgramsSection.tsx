import { Baby, HeartPulse, Stethoscope, UserRound } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { phpUrl } from '@/utils/media';

const PROGRAMS = [
  {
    icon: <HeartPulse size={24} />,
    title: 'Certificate in Nursing',
    duration: '2½ years',
    description: 'A comprehensive nursing programme combining theoretical instruction with supervised practical training.',
    features: ['Clinical practice at major hospitals', 'Skills laboratory training', 'Community health exposure'],
  },
  {
    icon: <Baby size={24} />,
    title: 'Certificate in Midwifery',
    duration: '2½ years',
    description: 'A specialised midwifery programme with hands-on maternal and neonatal care experience.',
    features: ['Maternal health training', 'Delivery room practice', 'Postnatal care expertise'],
  },
  {
    icon: <Stethoscope size={24} />,
    title: 'Diploma in Nursing (Extension)',
    duration: '1½ years',
    description: 'An advanced programme for enrolled nurses seeking diploma qualification and professional growth.',
    features: ['Advanced nursing concepts', 'Leadership training', 'Research methodology'],
  },
  {
    icon: <UserRound size={24} />,
    title: 'Diploma in Midwifery (Extension)',
    duration: '1½ years',
    description: 'An advanced programme for enrolled midwives pursuing higher clinical and professional competence.',
    features: ['Advanced midwifery skills', 'High-risk pregnancy management', 'Neonatal care specialisation'],
  },
];

export function ProgramsSection() {
  return (
    <section className="section programs" aria-labelledby="programs-title">
      <Container>
        <SectionHeading
          eyebrow="Academic programs"
          title="Our Programs"
          subtitle="Quality healthcare education for tomorrow's professionals."
          id="programs-title"
        />

        <div className="programs__grid">
          {PROGRAMS.map((program, position) => (
            <Reveal key={program.title} delay={position * 80}>
              <article className="program-card">
                <div className="program-card__top">
                  <span className="program-card__icon" aria-hidden="true">{program.icon}</span>
                  <span className="program-card__duration">{program.duration}</span>
                </div>
                <h3>{program.title}</h3>
                <p>{program.description}</p>
                <ul>
                  {program.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <a className="program-card__link" href={phpUrl('programs.php')}>
                  Explore programme <span aria-hidden="true">→</span>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
