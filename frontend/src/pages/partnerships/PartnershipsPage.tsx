import { ArrowRight, Building2, GraduationCap, Handshake, HeartHandshake, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset } from '@/utils/media';

const WAYS = [
  {
    icon: Building2,
    title: 'Clinical placements',
    text: 'Healthcare facilities can support supervised student rotations, mentoring and shared assessment of clinical competence.',
  },
  {
    icon: HeartHandshake,
    title: 'Community programmes',
    text: 'Organisations can work with students and staff on health education, outreach and service activities around Iganga.',
  },
  {
    icon: GraduationCap,
    title: 'Academic exchange',
    text: 'Institutions can collaborate on teaching, curriculum development, quality assurance and professional development.',
  },
  {
    icon: Users,
    title: 'Donors & volunteers',
    text: 'Supporters can contribute to learning resources, facilities, scholarships and the day-to-day work of the school.',
  },
];

const PARTNERS = ['Iganga Hospital', 'Bugiri Hospital', 'Busolwe Hospital', 'Tororo Hospital', 'Masafu Hospital', 'Mbale Regional Referral Hospital'];

export default function PartnershipsPage() {
  return (
    <>
      <PageHero
        eyebrow="Partnerships"
        title="Better health, built together."
        subtitle="Collaboration with consequence — working with hospitals, institutions, communities and supporters to strengthen healthcare education."
        image={asset('hero-5.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Partnerships' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="How you can work with us" title="A clear, mutual commitment" />
          <div className="feature-grid feature-grid--four">
            {WAYS.map((way, index) => {
              const Icon = way.icon;
              return (
                <Reveal key={way.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} title={way.title}>
                    <p>{way.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Organisations in our records"
            title="Our clinical partners"
            subtitle="ISNM holds Memoranda of Understanding with major hospitals for clinical training and shared assessment of competence."
          />
          <div className="feature-grid">
            {PARTNERS.map((partner, index) => (
              <Reveal key={partner} delay={index * 50}>
                <FeatureCard icon={<Handshake size={22} />} title={partner}>
                  <p>Clinical placements and student mentorship.</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Work with us"
        title="Partner for stronger healthcare education"
        image={asset('hero-6.jpg')}
        actions={
          <>
            <Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Start a conversation
            </Button>
            <Button href="/volunteer" variant="glass">Volunteer</Button>
          </>
        }
      />
    </>
  );
}
