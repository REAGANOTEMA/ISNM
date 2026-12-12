import { ArrowRight, BookOpenCheck, HeartHandshake, Home, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, media } from '@/utils/media';

const LIFE = [
  {
    icon: Home,
    title: 'Hostel & welfare',
    text: 'Arrangements for accommodation and student welfare are communicated by the school, with guidance on conduct, safety and reporting concerns.',
  },
  {
    icon: BookOpenCheck,
    title: 'Academic support',
    text: 'Revision sessions, skills practice and access to learning spaces help students keep pace with demanding programme requirements.',
  },
  {
    icon: HeartHandshake,
    title: 'Faith & reflection',
    text: 'The school’s faith-informed values shape a culture of service, respect and care for every patient and colleague.',
  },
  {
    icon: Users,
    title: 'Clubs & service',
    text: 'Group activities, community outreach and shared celebrations connect classroom learning with the wider community.',
  },
];

export default function StudentLifePage() {
  return (
    <>
      <PageHero
        eyebrow="Student Life"
        title="Life together, learning together."
        subtitle="More than a place to study, a community where discipline, care and service shape the next generation of health professionals."
        image={media('images/general-overview.jpeg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Student Life' }]}
      />

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal className="split__media">
              <SmartImage src={asset('campus.jpg')} alt="Students on the ISNM campus" />
              <div className="split__badge">
                <strong>Community</strong>
                <span>Life at ISNM</span>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <p className="eyebrow">More than a place to study</p>
              <SectionHeading align="left" title="Where students grow" />
              <div className="prose">
                <p>
                  Student life at ISNM blends academic rigour with genuine care for the whole person.
                  Students are supported to build professional habits, form lasting friendships and serve
                  the community around Iganga.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="What student life includes" title="Support for the whole student" />
          <div className="feature-grid feature-grid--four">
            {LIFE.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} title={item.title}>
                    <p>{item.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Start your journey"
        title="Start your ISNM journey"
        image={media('images/graduation-celebrations5.jpg')}
        actions={
          <>
            <Button href="/admissions" variant="gold" icon={<ArrowRight size={16} />}>
              Admissions
            </Button>
            <Button href="/gallery" variant="glass">See campus life</Button>
          </>
        }
      >
        <p>A supportive peer environment for holistic development, from orientation through graduation.</p>
      </CtaBand>
    </>
  );
}
