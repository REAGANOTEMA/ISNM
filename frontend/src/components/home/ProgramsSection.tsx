import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Baby, GraduationCap, HeartPulse, Stethoscope, UserRound } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { usePrograms } from '@/hooks/useSiteData';
import { FALLBACK_PROGRAMS, PROGRAM_BLURBS, PROGRAM_FEATURES, dedupeProgrammes } from '@/data/programs';

const ICONS: Record<string, ReactNode> = {
  CNN: <HeartPulse size={24} />,
  CNM: <Baby size={24} />,
  DNM: <Stethoscope size={24} />,
  DMM: <UserRound size={24} />,
  DNE: <GraduationCap size={24} />,
  BNM: <GraduationCap size={24} />,
};

function durationLabel(years: number | null): string {
  if (!years) return 'Flexible';
  return `${years} ${years === 1 ? 'year' : 'years'}`;
}

export function ProgramsSection() {
  const { data, isLoading } = usePrograms();
  const programmes = dedupeProgrammes(data && data.length > 0 ? data : FALLBACK_PROGRAMS);
  const list = isLoading ? [] : programmes;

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
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => (
                <div key={`program-skeleton-${index}`} className="skeleton skeleton-card" />
              ))
            : list.map((program, position) => (
                <Reveal key={program.code + program.id} delay={position * 80}>
                  <article className="program-card">
                    <div className="program-card__top">
                      <span className="program-card__icon" aria-hidden="true">
                        {ICONS[program.code] ?? <HeartPulse size={24} />}
                      </span>
                      <span className="program-card__duration">{durationLabel(program.durationYears)}</span>
                    </div>
                    <h3>{program.name}</h3>
                    <p>{PROGRAM_BLURBS[program.code] ?? 'A healthcare programme designed to develop competent, compassionate professionals.'}</p>
                    <ul>
                      {(PROGRAM_FEATURES[program.code] ?? ['Clinical practice', 'Skills laboratory training', 'Community health exposure']).map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <Link className="program-card__link" to="/programs">
                      Explore programme <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                </Reveal>
              ))}
        </div>
      </Container>
    </section>
  );
}
