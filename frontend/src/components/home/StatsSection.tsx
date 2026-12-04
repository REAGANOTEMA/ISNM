import { Award, GraduationCap, Stethoscope, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { Counter } from '@/components/common/Counter';
import { Skeleton } from '@/components/common/Skeleton';
import type { HomeStats } from '@/types/content';
import { phpUrl } from '@/utils/media';

interface StatsSectionProps {
  stats?: HomeStats;
  loading: boolean;
}

export function StatsSection({ stats, loading }: StatsSectionProps) {
  const cards = [
    {
      icon: <Users size={26} />,
      value: stats?.students ?? 0,
      suffix: '',
      label: 'Students Enrolled',
      tone: 'navy',
    },
    {
      icon: <GraduationCap size={26} />,
      value: stats?.programs ?? 4,
      suffix: '+',
      label: 'Academic Programs',
      tone: 'gold',
    },
    {
      icon: <Stethoscope size={26} />,
      value: stats?.practicum ?? 6,
      suffix: '',
      label: 'Practicum Sites',
      tone: 'green',
    },
    {
      icon: <Award size={26} />,
      value: stats?.years ?? 15,
      suffix: '+',
      label: 'Years of Excellence',
      tone: 'chocolate',
    },
  ];

  return (
    <section id="stats" className="stats-band" aria-label="ISNM at a glance">
      <Container>
        <div className="stats-band__grid">
          {cards.map((card, position) => (
            <Reveal key={card.label} delay={position * 70}>
              <a className={`stat-card stat-card--${card.tone}`} href={phpUrl('about.php')}>
                <span className="stat-card__icon" aria-hidden="true">{card.icon}</span>
                <span className="stat-card__value">
                  {loading ? <Skeleton className="skeleton--stat" /> : <Counter value={card.value} suffix={card.suffix} />}
                </span>
                <span className="stat-card__label">{card.label}</span>
              </a>
            </Reveal>
          ))}
        </div>
        <p className="stats-band__note">Live figures drawn from the ISNM management system.</p>
      </Container>
    </section>
  );
}
