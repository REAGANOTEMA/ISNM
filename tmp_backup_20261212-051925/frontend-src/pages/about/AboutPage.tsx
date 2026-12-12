import {
  Heart,
  Eye,
  Target,
  Sparkles,
  ShieldCheck,
  Scale,
  Users,
  Handshake,
  Flag,
  GraduationCap,
  BookOpen,
  Stethoscope,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, media, phpUrl } from '@/utils/media';

const DIRECTORS = [
  { name: 'Mr. Baliddawa David Byawaka', role: 'Chairman', image: media('images/mr.david-baliddawa-founder-and-executive-director.JPG') },
  { name: 'Mrs. Mercy Byawaka', role: 'Member', image: media('images/Mrs. Mercy-Byawaka-Member-Board-of-Directors.jpeg') },
  { name: 'Dr. Banonya Stephen', role: 'Member', image: media('images/Dr. Banonya-Stephen-Member-Board-of-Directors.JPG') },
];

const LEADERS = [
  { name: 'Sr. Edith Mwebaza', role: 'Principal', image: media('images/current-school-principal-sister-edith-mwebaza.JPG') },
  { name: 'Mr. Naluwairo David Kigenyi', role: 'Chairman, Governing Council', image: media('images/Mr. Naluwairo David Kigenyi.jpeg') },
  { name: 'Mr. Stephen Byawaka', role: 'Academic Director', image: media('images/academic-director-mr.stephen-bywaka.JPG') },
];

const VALUES = [
  { icon: ShieldCheck, label: 'Good Governance' },
  { icon: Scale, label: 'Transparency & Accountability' },
  { icon: Heart, label: 'Professionalism' },
  { icon: Users, label: 'Teamwork' },
  { icon: Handshake, label: 'Partnerships' },
  { icon: Flag, label: 'Non Partisan' },
];

const OBJECTIVES = [
  {
    icon: Building2,
    title: 'Build Institutional Capacity',
    text: 'Build the institutional capacity of the school to train quality nurses and midwives.',
  },
  {
    icon: Target,
    title: 'Resource Management',
    text: 'Enhance resource mobilisation, utilisation and management for the sustainable development of the school.',
  },
  {
    icon: Handshake,
    title: 'Partnerships & Networks',
    text: 'Develop strategic partnerships and networks at local, national and international levels to enhance the learning and teaching environment.',
  },
  {
    icon: Users,
    title: 'Stakeholder Participation',
    text: 'Promote the participation of all stakeholders in the affairs of the school.',
  },
];

const PROGRAMMES = [
  { icon: Stethoscope, title: 'Certificate in Nursing', text: 'Comprehensive nursing programme with theoretical and practical training.' },
  { icon: Heart, title: 'Certificate in Midwifery', text: 'Specialised midwifery programme with hands-on delivery experience.' },
  { icon: BookOpen, title: 'Diploma in Nursing (Extension)', text: 'Advanced programme for enrolled nurses seeking a diploma qualification.' },
  { icon: GraduationCap, title: 'Diploma in Midwifery (Extension)', text: 'Advanced programme for enrolled midwives.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ISNM"
        title="Excellence in Healthcare Education Since 2009"
        subtitle="Iganga School of Nursing and Midwifery is committed to producing world-class, competitive health workers through modern teaching methods, technology and research."
        image={asset('about-campus.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About ISNM' }]}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Apply Now
            </Button>
            <Button href="#governance" variant="glass">School Governance</Button>
          </>
        }
      />

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Introduction</p>
              <SectionHeading
                align="left"
                title="A disciplined mind for health action"
                subtitle="Since our establishment, we have been committed to producing world-class and competitive health workers through the use of modern teaching methods, technology and research."
              />
              <div className="prose">
                <p>
                  Our mission is to have a healthy and disease-free community by providing quality
                  healthcare education. Everything we do is guided by our motto,{' '}
                  <strong>&ldquo;Chosen to Serve&rdquo;</strong>, and by a disciplined mind for health
                  action.
                </p>
                <p>
                  The school is registered with the Ministry of Education and Sports and with the Uganda
                  Nurses and Midwives Council, and continues to grow into a premier institution for
                  nursing and midwifery education in Eastern Uganda.
                </p>
              </div>
            </Reveal>
            <Reveal className="split__media" delay={120}>
              <SmartImage src={asset('about-students.jpg')} alt="ISNM students and staff on campus" />
              <div className="split__badge">
                <strong>Since 2009</strong>
                <span>Training Healers. Saving Lives.</span>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Vision, Mission & Motto"
            title="Empowering Future Healthcare Leaders"
            subtitle="Building a healthier and disease-free community through excellence in nursing and midwifery education."
          />
          <div className="feature-grid">
            <Reveal>
              <FeatureCard icon={<Eye size={24} />} title="Vision">
                <p>&ldquo;To have a healthy and disease-free community.&rdquo;</p>
              </FeatureCard>
            </Reveal>
            <Reveal delay={80}>
              <FeatureCard icon={<Target size={24} />} title="Mission">
                <p>
                  &ldquo;To produce world-class and competitive health workers through the use of modern
                  teaching methods, technology and research.&rdquo;
                </p>
              </FeatureCard>
            </Reveal>
            <Reveal delay={160}>
              <FeatureCard icon={<Sparkles size={24} />} title="Motto">
                <p>
                  &ldquo;Chosen to Serve&rdquo;, a disciplined mind for health action.
                </p>
              </FeatureCard>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="What we stand for" title="Core Values" />
          <div className="value-grid">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.label} delay={index * 60}>
                  <div className="value-pill">
                    <Icon size={20} aria-hidden="true" />
                    {value.label}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--paper" id="governance">
        <Container>
          <SectionHeading
            eyebrow="Leadership & oversight"
            title="School Governance"
            subtitle="Strong, transparent governance keeps the school focused on quality education, staff and student discipline, and continuous improvement."
          />
          <div className="feature-grid">
            <Reveal>
              <FeatureCard icon={<Users size={24} />} title="Board of Directors">
                <p>
                  The school is owned by three founding members who also constitute the Board of
                  Directors, responsible for the strategic direction and oversight of the institution.
                </p>
              </FeatureCard>
            </Reveal>
            <Reveal delay={80}>
              <FeatureCard icon={<Scale size={24} />} title="Board of Governors">
                <p>
                  An advisory board with members representing several constituents. It meets twice each
                  semester to advise the directors on quality education, staff and student discipline.
                </p>
              </FeatureCard>
            </Reveal>
            <Reveal delay={160}>
              <FeatureCard icon={<Building2 size={24} />} title="School Management">
                <p>
                  The Principal runs the day-to-day affairs of the school, assisted by the Deputy and
                  staff who serve on academic, disciplinary, welfare, health and sanitation committees.
                </p>
              </FeatureCard>
            </Reveal>
          </div>

          <div style={{ marginTop: 36 }}>
            <SectionHeading eyebrow="Governance" title="Board of Directors" subtitle="The founding directors provide strategic direction and institutional oversight." align="left" />
            <div className="leader-grid leader-grid--premium">
              {DIRECTORS.map((p, i) => (
                <Reveal key={p.name} delay={i * 80}>
                  <article className="leader-card leader-card--premium">
                    <div className="leader-card__media">
                      <SmartImage src={p.image} alt={`${p.name}, ${p.role}, Board of Directors`} />
                    <span className="leader-card__overlay" aria-hidden="true" />
                    </div>
                    <div className="leader-card__body">
                      <p className="leader-card__role">{p.role}</p>
                      <h3 className="leader-card__name">{p.name}</h3>
                      <p className="leader-card__meta">Board of Directors</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 40 }}>
            <SectionHeading eyebrow="Administration" title="School Leadership" subtitle="The leadership team manages academics, student welfare, and day-to-day operations." align="left" />
            <div className="leader-grid leader-grid--premium">
              {LEADERS.map((p, i) => (
                <Reveal key={p.name} delay={i * 80}>
                  <article className="leader-card leader-card--premium">
                    <div className="leader-card__media">
                      <SmartImage src={p.image} alt={`${p.name}, ${p.role}`} />
                    <span className="leader-card__overlay" aria-hidden="true" />
                    </div>
                    <div className="leader-card__body">
                      <p className="leader-card__role">{p.role}</p>
                      <h3 className="leader-card__name">{p.name}</h3>
                    <p className="leader-card__meta">School Administration</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal>
            <div className="prose" style={{ marginTop: 28 }}>
              <p>
                Students have a democratically elected guild council that addresses student concerns and
                liaises between the administration and the student body.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Academic offering"
            title="Programmes Offered"
            subtitle="Pathways in nursing and midwifery that combine rigorous theory with supervised clinical practice."
          />
          <div className="feature-grid feature-grid--four">
            {PROGRAMMES.map((programme, index) => {
              const Icon = programme.icon;
              return (
                <Reveal key={programme.title} delay={index * 70}>
                  <FeatureCard icon={<Icon size={24} />} title={programme.title}>
                    <p>{programme.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
          <Reveal>
            <div className="cta-band__actions" style={{ marginTop: 28 }}>
              <Button href="/programs" variant="navy" icon={<ArrowRight size={16} />}>
                Explore all programmes
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Strategic direction"
            title="Strategic Objectives"
            subtitle="Four commitments that shape how we grow and serve our community."
          />
          <div className="feature-grid feature-grid--four">
            {OBJECTIVES.map((objective, index) => {
              const Icon = objective.icon;
              return (
                <Reveal key={objective.title} delay={index * 70}>
                  <FeatureCard icon={<Icon size={24} />} title={objective.title}>
                    <p>{objective.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Start today"
        title="Start Your Healthcare Journey Today"
        image={asset('cta-graduates.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Begin your application
            </Button>
            <Button href="/contact" variant="glass">Talk to admissions</Button>
          </>
        }
      >
        <p>
          Join a community shaped by service, discipline and compassion. Our admissions team is ready to
          guide you through every step.
        </p>
      </CtaBand>
    </>
  );
}

