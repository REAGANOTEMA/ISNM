import { ArrowRight, CalendarClock, Clock, GraduationCap, MapPin, Wallet } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { usePrograms } from '@/hooks/useSiteData';
import { asset, phpUrl } from '@/utils/media';

const BLURBS: Record<string, string> = {
  CNN: 'Build the clinical foundations of professional nursing practice through rigorous theory, simulation and supervised ward experience.',
  CNM: 'Develop the skills to support mothers and newborns through pregnancy, delivery and postnatal care in partner hospitals.',
  DNM: 'An advanced pathway for enrolled nurses to earn a diploma and take on greater clinical and leadership responsibility.',
  DMM: 'An advanced pathway for enrolled midwives to strengthen practice and progress to diploma-level qualification.',
  DNE: 'Prepare to teach and mentor the next generation of nurses through a diploma in nursing education.',
  BNM: 'A degree-level nursing programme combining advanced clinical practice, research and professional leadership.',
};

const SITES = [
  { name: 'Iganga Hospital', detail: 'Government hospital · 3km from school · 200 bed capacity' },
  { name: 'Bugiri Hospital', detail: 'Government hospital · 30km from school · 200 bed capacity' },
  { name: 'Tororo Hospital', detail: 'Government hospital · 50km from school · 200 bed capacity' },
  { name: 'Busolwe Hospital', detail: 'Government hospital · 40km from school · 200 bed capacity' },
  { name: 'Masafu Hospital', detail: 'Government hospital · 40km from school · 200 bed capacity' },
  { name: 'Mbale Regional Referral Hospital', detail: 'Government hospital · 80km from school · 300 bed capacity' },
];

const TRAINING = [
  'Each semester, students spend 8 weeks at practicum sites.',
  'Clinical mentors at hospitals provide daily supervision.',
  'Students rotate through partner hospitals during their training.',
];

const STEPS = [
  { title: 'Explore your programme', text: 'Compare pathways and confirm the entry requirements for your chosen programme.' },
  { title: 'Complete the application', text: 'Complete the online application form and attach the required academic documents.' },
  { title: 'Review and verification', text: 'Admissions reviews your records and verifies the information you submitted.' },
  { title: 'Offer and registration', text: 'Successful applicants receive an offer and a registration guide for the intake.' },
];

const ugx = (value: number | null): string =>
  value === null
    ? 'On request'
    : new Intl.NumberFormat('en-UG', { style: 'currency', currency: 'UGX', maximumFractionDigits: 0 }).format(value);

export default function ProgramsPage() {
  const { data, isLoading, isError } = usePrograms();
  const programmes = data ?? [];

  return (
    <>
      <PageHero
        eyebrow="Academic Programs"
        title="Our Academic Programs"
        subtitle="Comprehensive nursing and midwifery pathways that combine rigorous classroom learning with supervised clinical practice in partner hospitals."
        image={asset('facilities-class.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Programs' }]}
        actions={
          <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
            Apply Now
          </Button>
        }
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Programme catalogue"
            title="Choose the pathway that fits your calling"
            subtitle="Our catalogue is loaded live from the school’s academic records so the information you see reflects the current offering."
          />

          {isError ? (
            <p className="data-notice" role="status">
              Programme data is temporarily unavailable. Please try again shortly or contact admissions.
            </p>
          ) : null}

          <div className="program-grid">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div key={`p-skeleton-${index}`} className="skeleton skeleton-card" />
                ))
              : programmes.map((programme, index) => (
                  <Reveal key={programme.code + programme.id} delay={index * 50}>
                    <article className="program-card">
                      <div className="program-card__top">
                        <span className="program-card__code">{programme.code}</span>
                        <span className="program-card__type">{programme.type ?? 'Programme'}</span>
                      </div>
                      <h3 className="program-card__title">{programme.name}</h3>
                      <p className="program-card__meta">
                        <span>
                          <Clock size={14} aria-hidden="true" />
                          <strong>{programme.durationYears ?? '—'} years</strong>
                        </span>
                        <span>
                          <Wallet size={14} aria-hidden="true" />
                          {ugx(programme.totalFee)}
                        </span>
                      </p>
                      <p className="program-card__body" style={{ color: 'var(--ink-500)', lineHeight: 1.65 }}>
                        {BLURBS[programme.code] ?? 'A healthcare programme designed to develop competent, compassionate professionals.'}
                      </p>
                      <div className="program-card__actions">
                        <Button href={phpUrl('application.php')} variant="navy" size="sm" icon={<ArrowRight size={14} />}>
                          Apply
                        </Button>
                        <Button href="/admissions" variant="outline" size="sm">
                          Entry requirements
                        </Button>
                      </div>
                    </article>
                  </Reveal>
                ))}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Clinical Training"
            title="Clinical Practicum Sites"
            subtitle="ISNM has entered into Memoranda of Understanding with major hospitals to provide students with hands-on practical experience."
          />
          <div className="feature-grid">
            {SITES.map((site, index) => (
              <Reveal key={site.name} delay={index * 50}>
                <FeatureCard icon={<MapPin size={22} />} title={site.name}>
                  <p>{site.detail}</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Clinical Training Structure" title="How clinical learning works" />
          <div className="feature-grid">
            {TRAINING.map((item, index) => (
              <Reveal key={item} delay={index * 70}>
                <FeatureCard index={`0${index + 1}`} icon={<CalendarClock size={22} />} title={`Commitment ${index + 1}`}>
                  <p>{item}</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--paper">
        <Container>
          <SectionHeading eyebrow="Admission Process" title="Four steps to enrolment" />
          <div className="feature-grid feature-grid--four">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 60}>
                <FeatureCard icon={<GraduationCap size={22} />} index={`0${index + 1}`} title={step.title}>
                  <p>{step.text}</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Take the next step"
        title="Take the Next Step in Your Healthcare Career"
        image={asset('cta-graduates.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Begin your application
            </Button>
            <Button href="/contact" variant="glass">Talk to admissions</Button>
          </>
        }
      />
    </>
  );
}
