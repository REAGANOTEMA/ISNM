import { ArrowRight, BookOpen, Briefcase, GraduationCap, HeartPulse, Laptop, Library, Stethoscope, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, phpUrl } from '@/utils/media';

const OPPORTUNITIES = [
  { icon: Stethoscope, title: 'Clinical Instructor', text: 'Support students during clinical rotations with supervision and mentorship.' },
  { icon: GraduationCap, title: 'Guest Lecturer', text: 'Share specialist knowledge through lectures, seminars and workshops.' },
  { icon: Laptop, title: 'IT Support', text: 'Help maintain computer labs, systems and digital learning resources.' },
  { icon: Briefcase, title: 'Administrative Assistant', text: 'Assist offices with records, coordination and student support.' },
  { icon: HeartPulse, title: 'Health Screening Outreach', text: 'Join community health screening and education activities.' },
  { icon: Library, title: 'Library Assistant', text: 'Help organise and expand access to learning and reference materials.' },
];

const BENEFITS = [
  'Make a tangible difference in healthcare education',
  'Share your skills and experience with students',
  'Work alongside dedicated faculty and staff',
  'Be part of community health improvement in Eastern Uganda',
];

export default function VolunteerPage() {
  return (
    <>
      <PageHero
        eyebrow="Volunteer"
        title="Volunteer With Us"
        subtitle="Share your time and skills to help train competent, compassionate nurses and midwives."
        image={asset('hero-3.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Volunteer' }]}
        actions={
          <Button href={phpUrl('volunteer.php')} variant="gold" icon={<ArrowRight size={16} />}>
            Apply to volunteer
          </Button>
        }
      />

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal className="split__media">
              <img src={asset('student-life.jpg')} alt="Students and volunteers at ISNM" loading="lazy"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            </Reveal>
            <Reveal delay={120}>
              <p className="eyebrow">Why Volunteer?</p>
              <SectionHeading align="left" title="Give your time, change a life" />
              <div className="prose">
                <p>
                  Volunteers bring energy, expertise and perspective to our school. Whether you can
                  offer a few hours a week or a longer placement, your contribution helps students
                  learn and grow, and strengthens healthcare in the communities we serve.
                </p>
                <ul>
                  {BENEFITS.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Volunteer Opportunities" title="Ways to get involved" />
          <div className="feature-grid">
            {OPPORTUNITIES.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 50}>
                  <FeatureCard icon={<Icon size={22} />} title={item.title}>
                    <p>{item.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <div className="feature-card feature-card--wide" style={{ padding: 32 }}>
            <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <span className="feature-card__icon"><Users size={24} /></span>
              <div style={{ flex: 1, minWidth: 260 }}>
                <h3 className="feature-card__title">Ready to help?</h3>
                <p className="feature-card__body">
                  Complete the volunteer application and tell us how you would like to contribute.
                  The school will review your details and contact you about next steps.
                </p>
                <div className="cta-band__actions" style={{ marginTop: 16 }}>
                  <Button href={phpUrl('volunteer.php')} variant="navy" icon={<ArrowRight size={16} />}>
                    Volunteer application
                  </Button>
                  <Button href="/contact" variant="outline">
                    <BookOpen size={15} /> Ask a question
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Together"
        title="Your skills can shape a health worker"
        image={asset('cta-community.jpg')}
        actions={
          <>
            <Button href={phpUrl('volunteer.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Apply now
            </Button>
            <Button href="/partnerships" variant="glass">Partner with us</Button>
          </>
        }
      />
    </>
  );
}
