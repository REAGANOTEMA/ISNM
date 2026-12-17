import { ArrowRight, HelpCircle } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { Reveal } from '@/components/common/Reveal';
import { Accordion } from '@/components/pages/Accordion';
import { faqItems } from '@/pages/legal/legalContent';
import { asset } from '@/utils/media';

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Frequently Asked Questions"
        subtitle="Quick answers to common questions about applying, studying and working at Iganga School of Nursing and Midwifery."
        image={asset('campus.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Answers at a glance"
            title="How can we help?"
            subtitle="Browse the questions below. If you still need help, our offices are a call or message away."
          />
          <Reveal>
            <div className="faq-wrap">
              <span className="faq-wrap__icon" aria-hidden="true">
                <HelpCircle size={22} />
              </span>
              <Accordion items={faqItems} />
            </div>
          </Reveal>
        </Container>
      </section>

      <CtaBand
        eyebrow="Still need help?"
        title="Talk to the right office"
        image={asset('hero-2.jpg')}
        actions={
          <>
            <Button to="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Contact us
            </Button>
            <Button to="/admissions" variant="glass">
              Admissions
            </Button>
          </>
        }
      />
    </>
  );
}

