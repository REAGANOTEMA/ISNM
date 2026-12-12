import { ArrowRight, Building2, FlaskConical, Library, Monitor, Stethoscope } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { media } from '@/utils/media';

const SPACES = [
  { icon: Building2, title: 'Classrooms', text: 'Teaching spaces for nursing and midwifery theory, group discussion, case review and assessment preparation.', image: media('images/classes.JPG') },
  { icon: FlaskConical, title: 'Skills laboratory', text: 'Practical sessions allow students to rehearse clinical procedures before supervised work with patients.', image: media('images/skills-lab-nurses.jpeg') },
  { icon: Library, title: 'Library & revision', text: 'A quiet place for reading, revision and research that supports both coursework and professional development.', image: media('images/revision-library.jpg') },
  { icon: Monitor, title: 'Computer lab', text: 'Access to digital learning and record-keeping practice, supporting documentation skills used in modern healthcare.', image: media('images/computer-students.jpeg') },
  { icon: FlaskConical, title: 'Clinical simulation', text: 'Realistic simulation equipment that builds confidence and competence before clinical placement.', image: media('images/skills-lab-s.jpeg') },
  { icon: Building2, title: 'Student hostel', text: 'Safe, comfortable accommodation that supports a focused and supportive student community.', image: media('images/diploma-hostel.jpeg') },
];

const SITES = ['Iganga Hospital', 'Bugiri Hospital', 'Tororo Hospital', 'Busolwe Hospital', 'Masafu Hospital', 'Mbale Regional Referral Hospital'];

export default function FacilitiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Facilities"
        title="Spaces built for practice."
        subtitle="Where theory becomes skill, modern classrooms, a skills laboratory, a library and a computer lab that support nursing and midwifery education."
        image={media('images/skills-lab-nurses.jpeg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Facilities' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Our learning facilities"
            title="Where theory becomes skill"
            subtitle="Every space is designed to help students connect classroom knowledge with safe, competent practice."
          />
          <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            {SPACES.map((space, index) => {
              const Icon = space.icon;
              return (
                <Reveal key={space.title} delay={index * 60}>
                  <article className="editorial-card">
                    <div className="editorial-card__media">
                      <SmartImage src={space.image} alt={`ISNM ${space.title.toLowerCase()}`} />
                    </div>
                    <div className="editorial-card__body">
                      <span className="feature-card__icon" style={{ width: 44, height: 44 }}>
                        <Icon size={20} />
                      </span>
                      <h3 className="editorial-card__title">{space.title}</h3>
                      <p className="editorial-card__excerpt" style={{ WebkitLineClamp: 4 }}>{space.text}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Active clinical sites"
            title="Where students practise"
            subtitle="ISNM holds Memoranda of Understanding with major hospitals for supervised clinical training."
          />
          <div className="feature-grid">
            {SITES.map((site, index) => (
              <Reveal key={site} delay={index * 50}>
                <FeatureCard icon={<Stethoscope size={22} />} title={site}>
                  <p>Supervised student rotations and clinical mentorship.</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Visit our learning spaces"
        title="See the facilities for yourself"
        image={media('images/revision-library.jpg')}
        actions={
          <>
            <Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Arrange a visit
            </Button>
            <Button href="/gallery" variant="glass">View gallery</Button>
          </>
        }
      />
    </>
  );
}
