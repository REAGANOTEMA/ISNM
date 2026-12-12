import { ArrowRight, BookOpenCheck, ClipboardCheck, HeartPulse, IdCard, ShieldCheck, GraduationCap, Sparkles } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { Accordion } from '@/components/pages/Accordion';
import { CtaBand } from '@/components/pages/CtaBand';
import { media, phpUrl } from '@/utils/media';

const REQUIREMENTS = [
  {
    icon: BookOpenCheck,
    title: 'Academic preparation',
    text: 'Completed secondary education with the science background required for your chosen programme. Bring your certificates and transcripts for verification.',
  },
  {
    icon: ClipboardCheck,
    title: 'Application record',
    text: 'A completed online application with accurate personal details, programme choice and contact information that remains reachable.',
  },
  {
    icon: IdCard,
    title: 'Identification',
    text: 'Valid identification and any documents requested for registration, such as birth certification or previous institutional records.',
  },
  {
    icon: HeartPulse,
    title: 'Fitness to practise',
    text: 'A commitment to professional conduct, respectful patient care and the clinical placement expectations of the programme.',
  },
];

const STEPS = [
  {
    icon: Sparkles,
    title: 'Explore your programme',
    text: 'Read about our nursing and midwifery pathways and speak with admissions about the programme that fits your goals.',
  },
  {
    icon: ClipboardCheck,
    title: 'Complete the online form',
    text: 'Submit the application form with accurate details and the documents requested for the current intake.',
  },
  {
    icon: ShieldCheck,
    title: 'Review and verification',
    text: 'Our team checks your records and may invite you for a conversation before confirming eligibility.',
  },
  {
    icon: GraduationCap,
    title: 'Offer and registration',
    text: 'Successful applicants receive guidance on reporting, registration requirements and orientation.',
  },
];

const FAQS = [
  {
    id: 'review',
    question: 'How are applications reviewed?',
    answer:
      'Applications are reviewed for academic readiness, completeness of documentation and alignment with the selected programme. The admissions office may request clarification or an interview before an offer is made.',
  },
  {
    id: 'dates',
    question: 'When are intakes and closing dates?',
    answer:
      'Applications are received ahead of each published intake. Intake dates, closing dates and interview schedules are communicated by the admissions office; contact us early to confirm the current cycle.',
  },
  {
    id: 'change',
    question: 'Can I change my programme after applying?',
    answer:
      'Yes. Contact the admissions office before the review stage so your programme preference can be discussed and updated where a place is available.',
  },
  {
    id: 'thresholds',
    question: 'Where can I confirm the exact entry requirements?',
    answer:
      'The exact academic thresholds for each programme are confirmed by the admissions office for the current intake. Contact admissions before you apply if a requirement is unclear rather than guessing.',
  },
];

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Admissions"
        title="Your calling begins here."
        subtitle="An education shaped by service. Review the pathways, prepare your documents, and submit your application online, we guide you from first enquiry through registration and orientation."
        image={media('images/diploma-graduates-on-gown-use-it-for-hero.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Admissions' }]}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Begin your application
            </Button>
            <Button href="/programs" variant="glass">Explore programmes</Button>
          </>
        }
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Entry requirements"
            title="Academic preparation, records and fitness to practise"
            subtitle="The exact academic thresholds for each programme are confirmed by the admissions office for the current intake. Use this list to prepare your documents and check the details that apply to you."
          />
          <div className="feature-grid feature-grid--four">
            {REQUIREMENTS.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={24} />} title={item.title}>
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
          <SectionHeading eyebrow="Application" title="Four steps to enrolment" />
          <div className="feature-grid feature-grid--four">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} index={`0${index + 1}`} title={step.title}>
                    <p>{step.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Good to know</p>
              <SectionHeading align="left" title="Admissions questions, answered" />
              <div className="prose">
                <p>
                  From first application to graduation, you are part of a community that values both
                  competence and character. Have your documents ready and start the form. If you need
                  guidance, the admissions office is only a message away.
                </p>
              </div>
              <div className="cta-band__actions" style={{ marginTop: 22 }}>
                <Button href="/contact" variant="navy" icon={<ArrowRight size={16} />}>
                  Contact admissions
                </Button>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <Accordion items={FAQS} />
            </Reveal>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Begin your application today"
        image={media('images/graduation-celebrations4.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Start application
            </Button>
            <Button href="/resources" variant="glass">Document checklist</Button>
          </>
        }
      />
    </>
  );
}
