import { ArrowRight, BadgeCheck, HandHeart } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { Button } from '@/components/common/Button';
import { asset, media } from '@/utils/media';

export function AboutSection() {
  return (
    <section className="section about" aria-labelledby="about-title">
      <Container className="about__grid">
        <Reveal className="about__media">
          <div className="about__media-main">
            <img
              src={asset('about-campus.jpg')}
              alt="ISNM graduation and certificate presentation"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="about__media-secondary">
            <img
              src={media('images/students-in-class.jpg')}
              alt="Nursing students learning in class at ISNM"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figure className="about__media-badge">
            <img
              src={media('images/current-school-principal-sister-edith-mwebaza.JPG')}
              alt="Sister Edith Mwebaza, Principal of Iganga School of Nursing and Midwifery"
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <strong>Sr. Edith Mwebaza</strong>
              <span>Principal, ISNM</span>
            </figcaption>
          </figure>
        </Reveal>

        <Reveal className="about__content" delay={120}>
          <p className="eyebrow">About ISNM</p>
          <h2 id="about-title" className="about__title">
            A trusted home for nursing and midwifery excellence
          </h2>
          <span className="section-heading__rule section-heading__rule--left" aria-hidden="true" />

          <p className="about__lead">
            Iganga School of Nursing and Midwifery is a private nursing school registered by the
            Registrar of Companies as a Limited Liability Company. The school is also registered with
            the Ministry of Education &amp; Sports (MOES) and the Uganda Nurses and Midwives Council
            (UNMC).
          </p>

          <div className="about__values">
            <article>
              <span className="about__value-icon about__value-icon--gold" aria-hidden="true"><BadgeCheck size={20} /></span>
              <h3>Vision</h3>
              <p>“To have a healthy and disease free community.”</p>
            </article>
            <article>
              <span className="about__value-icon about__value-icon--green" aria-hidden="true"><HandHeart size={20} /></span>
              <h3>Mission</h3>
              <p>
                “To produce world class and competitive health workers through the use of modern
                teaching methods, technology and research.”
              </p>
            </article>
          </div>

          <div className="about__actions">
            <Button href="/about" variant="navy" icon={<ArrowRight size={16} />}>
              Learn more about ISNM
            </Button>
            <Button href="/programs" variant="outline">
              View programs
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
