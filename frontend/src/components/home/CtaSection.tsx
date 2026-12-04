import { ArrowRight, Phone } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { Reveal } from '@/components/common/Reveal';
import { asset, phpUrl } from '@/utils/media';

export function CtaSection() {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="cta-band__media" aria-hidden="true">
        <img src={asset('cta-graduates.jpg')} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="cta-band__veil" aria-hidden="true" />
      <Container className="cta-band__content">
        <Reveal>
          <p className="eyebrow eyebrow--light">Get started</p>
          <h2 id="cta-title">Ready to start your healthcare journey?</h2>
          <p>
            Join thousands of successful healthcare professionals who began their careers at ISNM.
          </p>
          <div className="cta-band__actions">
            <Button href={phpUrl('application.php')} variant="gold" size="lg" icon={<ArrowRight size={18} />}>
              Apply Online
            </Button>
            <Button href={phpUrl('contact.php')} variant="glass" size="lg" icon={<Phone size={18} />}>
              Contact Us
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
