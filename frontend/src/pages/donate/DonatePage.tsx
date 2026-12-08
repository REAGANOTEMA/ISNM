import { ArrowRight, BookOpen, HeartHandshake, Laptop, RefreshCw, Stethoscope, Wallet, Building2 } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { media, phpUrl } from '@/utils/media';

const WAYS = [
  { icon: HeartHandshake, title: 'One-Time Donation', text: 'Make a single gift that goes directly towards training competent, compassionate health workers.' },
  { icon: RefreshCw, title: 'Monthly Giving', text: 'Provide steady support that helps the school plan for the long term.' },
  { icon: BookOpen, title: 'Scholarship Fund', text: 'Help a deserving student access nursing or midwifery education.' },
  { icon: Building2, title: 'Support Specific Projects', text: 'Direct your gift to a project that matters to you.' },
];

const PROJECTS = [
  { icon: BookOpen, title: 'Modern Library Development', text: 'Expand reading and research resources for students and staff.' },
  { icon: Laptop, title: 'Computer Lab Enhancement', text: 'Strengthen digital learning and health record-keeping practice.' },
  { icon: Stethoscope, title: 'Skills Laboratory Equipment', text: 'Equip simulation and clinical skills practice.' },
  { icon: Building2, title: 'Student Hostel Construction', text: 'Improve safe, comfortable accommodation for students.' },
];

export default function DonatePage() {
  return (
    <>
      <PageHero
        eyebrow="Support ISNM"
        title="Make a Difference"
        subtitle="Your donation transforms healthcare education, helping us train competent, caring nurses and midwives for Uganda."
        image={media('images/parents-sitted-on-graduation-day.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Donate' }]}
        actions={
          <Button href={phpUrl('donation.php')} variant="gold" icon={<ArrowRight size={16} />}>
            Donate now
          </Button>
        }
      />

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Why Support ISNM?</p>
              <SectionHeading align="left" title="Your gift trains the next generation of health workers" />
              <div className="prose">
                <p>
                  Every contribution strengthens our ability to produce world-class, competitive health
                  workers through modern teaching methods, technology and research. Your support helps
                  with facilities, equipment, scholarships and the everyday work of the school.
                </p>
              </div>
            </Reveal>
            <Reveal className="split__media" delay={120}>
              <SmartImage src={media('images/skills-lab-nurses.jpeg')} alt="ISNM skills laboratory supported by donors" />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Ways to Give" title="Choose how you would like to help" />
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

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Support Specific Projects"
            title="Give to a project that matters to you"
            subtitle="Direct your gift towards an area where you can see the impact."
          />
          <div className="feature-grid feature-grid--four">
            {PROJECTS.map((project, index) => {
              const Icon = project.icon;
              return (
                <Reveal key={project.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} title={project.title}>
                    <p>{project.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
          <Reveal>
            <div className="cta-band__actions" style={{ marginTop: 28 }}>
              <Button href={phpUrl('donation.php')} variant="navy" icon={<Wallet size={16} />}>
                Continue to secure donation
              </Button>
            </div>
            <p className="form-note" style={{ marginTop: 10 }}>
              Donations are processed securely through the school’s existing donation system.
            </p>
          </Reveal>
        </Container>
      </section>

      <CtaBand
        eyebrow="Give with confidence"
        title="Every gift strengthens healthcare education"
        image={media('images/graduation-celebrations6.jpg')}
        actions={
          <>
            <Button href={phpUrl('donation.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Donate now
            </Button>
            <Button href="/contact" variant="glass">Talk to us</Button>
          </>
        }
      >
        <p>Thank you for considering a gift to Iganga School of Nursing and Midwifery.</p>
      </CtaBand>
    </>
  );
}
