import { ArrowRight, Award, Building2, Bus, Handshake, Landmark, GraduationCap } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, media, phpUrl } from '@/utils/media';

const MILESTONES = [
  {
    year: '2009',
    title: 'Foundation Year',
    text: 'ISNM was established with 13 founding students and a vision to transform healthcare education in Eastern Uganda. The school opened its doors with a handful of dedicated staff and a commitment to excellence.',
  },
  {
    year: '2012',
    title: 'First Major Expansion',
    text: "Enrolment grew to over 60 students. New classrooms were constructed and the first batch of midwifery students graduated with outstanding results, establishing ISNM's reputation for academic excellence.",
  },
  {
    year: '2015',
    title: 'Clinical Partnerships',
    text: 'Established clinical training partnerships with 7 major hospitals including Iganga Hospital, Mbale Regional Referral Hospital and Tororo Hospital, providing students with real-world experience.',
  },
  {
    year: '2018',
    title: 'Academic Excellence',
    text: "Enrolment surpassed 200 students. Construction of a multi-purpose hall, additional classrooms and a girls' hostel began. The school also acquired 12 acres of land for future expansion.",
  },
  {
    year: '2020',
    title: 'Infrastructure Growth',
    text: "Enrolment surpassed 200 students. Construction of a multi-purpose hall, additional classrooms and a girls' hostel began. The school also acquired 12 acres of land for future expansion.",
  },
  {
    year: '2023',
    title: 'Digital Transformation',
    text: 'Commissioned a modern computer laboratory with 60 computers, implemented digital learning management systems, and upgraded the library with current medical texts and research databases.',
  },
  {
    year: '2025',
    title: 'Present Day',
    text: 'ISNM now serves 315+ students with a comprehensive range of nursing and midwifery programmes. State-of-the-art skills laboratories, dedicated faculty and a growing campus continue to elevate the standard of healthcare education.',
  },
];

const ACHIEVEMENTS = [
  { icon: Award, title: 'Academic Excellence', text: '100% pass rate in midwifery and over 85% in nursing in all state final examinations.' },
  { icon: Building2, title: 'Infrastructure Development', text: "Multi-purpose hall, computer lab, six classrooms, girls' hostel and modern facilities." },
  { icon: Bus, title: 'Transportation', text: 'Coaster buses for student transportation to clinical sites and school functions.' },
  { icon: Handshake, title: 'Clinical Partnerships', text: 'Partnerships with 7 major hospitals including Iganga, Mbale Regional and Tororo hospitals.' },
  { icon: GraduationCap, title: 'Faculty Development', text: "Sponsored staff for Medical Education at Health Tutors' College, Mulago." },
  { icon: Landmark, title: 'Land Acquisition', text: 'Acquired over 12 acres of registered/leased land for future development.' },
];

export default function HistoryPage() {
  return (
    <>
      <PageHero
        eyebrow="Our History"
        title="A Legacy of Healthcare Excellence"
        subtitle="From humble beginnings to a beacon of healthcare education, tracing the milestones that shaped Iganga School of Nursing and Midwifery."
        image={asset('hero-2.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Our History' }]}
      />

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Our Journey</p>
              <SectionHeading
                align="left"
                title="Our Journey of Excellence in Healthcare Education"
                subtitle="Established in 2009 to produce world-class healthcare professionals, ISNM began with just 13 students and has grown into a premier institution serving hundreds of learners."
              />
              <div className="prose">
                <p>
                  Over more than fifteen years, the school has earned a reputation for discipline,
                  academic rigour and compassionate care. Each milestone reflects the dedication of staff,
                  students, partners and the communities we serve.
                </p>
              </div>
            </Reveal>
            <Reveal className="split__media" delay={120}>
              <SmartImage src={asset('founder.jpg')} alt="ISNM founders and leadership" />
              <div className="split__badge">
                <strong>15+ Years</strong>
                <span>Of healthcare education</span>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Milestones" title="Our Journey" align="left" />
          <div className="timeline">
            {MILESTONES.map((milestone, index) => (
              <Reveal key={milestone.year} delay={index * 40}>
                <article className="timeline__item">
                  <p className="timeline__year">{milestone.year}</p>
                  <h3 className="timeline__title">{milestone.title}</h3>
                  <p className="timeline__text">{milestone.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="What we have built"
            title="Our Achievements"
            subtitle="Milestones that continue to strengthen teaching, learning and clinical practice."
          />
          <div className="feature-grid">
            {ACHIEVEMENTS.map((item, index) => {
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

      <section className="section section--paper">
        <Container>
          <div className="split split--reverse">
            <Reveal className="split__media">
              <SmartImage src={media('images/current-school-principal-sister-edith-mwebaza.JPG')} alt="Sr. Edith Mwebaza, Principal of ISNM" />
              <div className="split__badge">
                <strong>Sr. Edith Mwebaza</strong>
                <span>Principal</span>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <p className="eyebrow">Leadership</p>
              <SectionHeading align="left" title="Servant leadership, lasting legacy" />
              <div className="prose">
                <blockquote className="quote-card__text" style={{ borderLeft: '3px solid var(--gold-500)', paddingLeft: 18 }}>
                  &ldquo;We believe in servant leadership, leading by example, empowering both staff and
                  students to reach their full potential.&rdquo;
                </blockquote>
                <p>
                  Our leadership team is committed to maintaining high standards of education, ensuring
                  student welfare, and fostering an environment that produces competent healthcare
                  professionals. Through transparent governance, continuous professional development and a
                  culture of mutual respect, we create a nurturing academic community where excellence
                  thrives.
                </p>
              </div>
            </Reveal>
          </div>

          <div style={{ marginTop: 40 }}>
            <SectionHeading eyebrow="Leadership through the years" title="Continuity of vision" />
            <div className="leader-grid leader-grid--premium">
              {[
                { name: 'Mr. Baliddawa David Byawaka', role: 'Founder & Executive Director / Chairman', image: media('images/mr.david-baliddawa-founder-and-executive-director.JPG') },
                { name: 'Sr. Edith Mwebaza', role: 'Current Principal', image: media('images/current-school-principal-sister-edith-mwebaza.JPG') },
                { name: 'Leadership Transition', role: 'New and former principal - continuity of service', image: media('images/new-and-old-principal-shaking-hands.JPG') },
              ].map((p, i) => (
                <Reveal key={p.name} delay={i * 80}>
                  <article className="leader-card leader-card--premium">
                    <div className="leader-card__media">
                      <SmartImage src={p.image} alt={p.name} />
                      <span className="leader-card__overlay" aria-hidden="true" />
                    </div>
                    <div className="leader-card__body">
                      <p className="leader-card__role">Leadership</p>
                      <h3 className="leader-card__name">{p.name}</h3>
                      <p className="leader-card__meta">{p.role}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Join the legacy"
        title="Join thousands of successful healthcare professionals who started their careers at ISNM"
        image={asset('hero-4.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Apply Now
            </Button>
            <Button href="/programs" variant="glass">View programmes</Button>
          </>
        }
      />
    </>
  );
}
