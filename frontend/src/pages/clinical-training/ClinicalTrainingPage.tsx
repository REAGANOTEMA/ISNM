import { ArrowRight, ClipboardCheck, MessageSquare, ShieldCheck, Stethoscope } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, media, phpUrl } from '@/utils/media';

const COMMITMENTS = [
  {
    index: '01',
    icon: ClipboardCheck,
    kicker: 'Preparation',
    title: 'Ready before arrival',
    text: 'Students complete skills practice and safety preparation before entering a clinical area.',
  },
  {
    index: '02',
    icon: Stethoscope,
    kicker: 'Supervision',
    title: 'Guided by professionals',
    text: 'Clinical staff and school staff work together to guide learning and protect patient safety.',
  },
  {
    index: '03',
    icon: MessageSquare,
    kicker: 'Reflection',
    title: 'Learning made deliberate',
    text: 'Students review experiences, link them to theory and identify what they need to improve.',
  },
  {
    index: '04',
    icon: ShieldCheck,
    kicker: 'Conduct',
    title: 'Professional standards',
    text: 'Respect, confidentiality, punctuality and accountability are expected in every placement.',
  },
];

const SITES = ['Iganga Hospital', 'Bugiri Hospital', 'Tororo Hospital', 'Busolwe Hospital', 'Masafu Hospital', 'Mbale Regional Referral Hospital'];

export default function ClinicalTrainingPage() {
  return (
    <>
      <PageHero
        eyebrow="Clinical Training"
        title="From classroom to patient care."
        subtitle="Practice with purpose, supervised clinical training that turns knowledge into safe, compassionate care."
        image={media('images/skill-nurses.jpeg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Clinical Training' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="How we train" title="Four commitments" />
          <div className="feature-grid feature-grid--four">
            {COMMITMENTS.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} index={item.index} title={`${item.kicker} · ${item.title}`}>
                    <p>{item.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Clinical placement guide</p>
              <SectionHeading align="left" title="Training that protects patients and learners" />
              <div className="prose">
                <p>
                  Clinical placements are a partnership between the school and our affiliated hospitals.
                  Students are prepared, supervised and assessed against professional standards, and are
                  expected to act with respect, confidentiality and accountability at all times.
                </p>
                <ul style={{ display: 'grid', gap: 10, marginTop: 6 }}>
                  <li>Each semester, students spend 8 weeks at practicum sites.</li>
                  <li>Clinical mentors at hospitals provide daily supervision.</li>
                  <li>Students rotate through partner hospitals during their training.</li>
                </ul>
              </div>
            </Reveal>
            <Reveal className="split__media" delay={120}>
              <SmartImage src={asset('facilities-lab.jpg')} alt="Clinical skills practice at ISNM" />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Active placement sites" title="Where your care will matter" />
          <div className="feature-grid">
            {SITES.map((site, index) => (
              <Reveal key={site} delay={index * 50}>
                <FeatureCard icon={<Stethoscope size={22} />} title={site}>
                  <p>Supervised rotations with clinical mentorship.</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Train with purpose"
        title="Train where your care will matter"
        image={asset('cta-graduates.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Apply Now
            </Button>
            <Button href="/facilities" variant="glass">Explore facilities</Button>
          </>
        }
      />
    </>
  );
}
