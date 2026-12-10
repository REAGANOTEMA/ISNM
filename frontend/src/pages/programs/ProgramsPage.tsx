import { ArrowRight, CalendarClock, Clock, GraduationCap, MapPin, Wallet } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { usePrograms } from '@/hooks/useSiteData';
import { FALLBACK_PROGRAMS, PROGRAM_BLURBS } from '@/data/programs';
import { media, phpUrl } from '@/utils/media';

const SITES = [
  { name: 'Iganga Hospital', detail: 'Government Hospital ? 3 km from school ? 200 bed capacity' },
  { name: 'Bugiri Hospital', detail: 'Government Hospital ? 30 km from school ? 200 bed capacity' },
  { name: 'Tororo Hospital', detail: 'Government Hospital ? 50 km from school ? 200 bed capacity' },
  { name: 'Busolwe Hospital', detail: 'Government Hospital ? 40 km from school ? 200 bed capacity' },
  { name: 'Masafu Hospital', detail: 'Government Hospital ? 40 km from school ? 200 bed capacity' },
  { name: 'Mbale Regional Referral Hospital', detail: 'Government Hospital ? 80 km from school ? 300 bed capacity' },
];

const DETAILED = [
  {
    title: 'Certificate in Nursing', duration: '2? Years',
    overview: 'Our Certificate in Nursing program provides comprehensive nursing education combining theoretical knowledge with practical clinical experience. Students are trained to provide quality nursing care in various healthcare settings.',
    entry: ['Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics at least with a pass or D for candidates of the New Lower Secondary curriculum','This MUST be obtained at the same sitting','"A" Level is an added advantage',"Attach copies of both O' and A' Level results/certificates"],
    content: ['Anatomy and Physiology','Pharmacology','Medical Surgical Nursing','Community Health Nursing','Mental Health Nursing','Pediatric Nursing','Research Methodology','Clinical Practicum'],
    note: 'Students gain hands-on experience at major hospitals including Iganga, Bugiri, Busolwe, Tororo, Masafu, and Mbale Regional Referral hospitals.',
    image: media('images/skills-lab-nurses.jpeg'),
  },
  {
    title: 'Certificate in Midwifery', duration: '2? Years',
    overview: 'Our Certificate in Midwifery program specializes in maternal and child health, preparing students to provide comprehensive midwifery care including antenatal, intrapartum, and postnatal services.',
    entry: ['Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics at least with a pass or D for candidates of the New Lower Secondary curriculum','This MUST be obtained at the same sitting','"A" Level is an added advantage',"Attach copies of both O' and A' Level results/certificates"],
    content: ['Midwifery Foundations','Antenatal Care','Intrapartum Care','Postnatal Care','Newborn Care','Family Planning','High Risk Pregnancy Management','Clinical Practicum'],
    note: 'Extensive hands-on training in delivery rooms and maternity wards at partner hospitals, ensuring students gain practical experience in real delivery situations.',
    image: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'),
  },
  {
    title: 'Diploma in Nursing - Extension', duration: '1? Years',
    overview: 'This extension program is designed for enrolled nurses who wish to upgrade to diploma level, providing advanced nursing knowledge and leadership skills.',
    entry: ['Must have qualified as an Enrolled Nurse from a recognized Institution','Must have a pass slip and a Certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)','Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)','Must have an experience of two (2) years in the field'],
    content: ['Advanced Nursing Concepts','Nursing Leadership and Management','Advanced Medical Surgical Nursing','Research and Evidence-Based Practice','Healthcare Ethics and Law','Quality Improvement in Healthcare','Teaching and Supervision Skills'],
    note: 'Graduates can work as senior nurses, nursing officers, nurse managers, and pursue further education to become nurse educators or advanced practice nurses.',
    image: media('images/students-in-class.jpg'),
  },
  {
    title: 'Diploma in Midwifery - Extension', duration: '1? Years',
    overview: 'This extension program is designed for enrolled midwives who wish to upgrade to diploma level, providing advanced midwifery skills and specialized knowledge in maternal health.',
    entry: ['Must have qualified as an Enrolled Midwife from a recognized Institution','Must have a pass slip and a Certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)','Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)','Must have an experience of two (2) years in the field'],
    content: ['Advanced Midwifery Practice','High Risk Obstetrics','Neonatal Intensive Care','Gynecological Nursing','Midwifery Research','Healthcare Management','Reproductive Health Policy'],
    note: 'Graduates can work as senior midwives, maternity ward managers, reproductive health specialists, and pursue roles in healthcare policy and administration.',
    image: media('images/diploma-2students.jpeg'),
  },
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
  const { data, isLoading } = usePrograms();
  const programmes = data && data.length > 0 ? data : isLoading ? [] : FALLBACK_PROGRAMS;

  return (
    <>
      <PageHero
        eyebrow="Academic Programs"
        title="Our Academic Programs"
        subtitle="Comprehensive nursing and midwifery pathways that combine rigorous classroom learning with supervised clinical practice in partner hospitals."
        image={media('images/certificate-students-good-for-hero-andsome-pages-as-well.jpg')}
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
            subtitle="Quality healthcare education for tomorrow's professionals. Our catalogue is loaded live from the school records."
          />
          <div className="program-grid">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (<div key={`p-skeleton-${index}`} className="skeleton skeleton-card" />))
              : programmes.map((programme, index) => (
                  <Reveal key={programme.code + programme.id} delay={index * 50}>
                    <article className="program-card">
                      <div className="program-card__top">
                        <span className="program-card__code">{programme.code}</span>
                        <span className="program-card__type">{programme.type ?? 'Programme'}</span>
                      </div>
                      <h3 className="program-card__title">{programme.name}</h3>
                      <p className="program-card__meta">
                        <span><Clock size={14} aria-hidden="true" /><strong>{programme.durationYears ?? 'N/A'} years</strong></span>
                        <span><Wallet size={14} aria-hidden="true" />{ugx(programme.totalFee)}</span>
                      </p>
                      <p className="program-card__body" style={{ color: 'var(--ink-500)', lineHeight: 1.65 }}>
                        {PROGRAM_BLURBS[programme.code] ?? 'A healthcare programme designed to develop competent, compassionate professionals.'}
                      </p>
                      <div className="program-card__actions">
                        <Button href={phpUrl('application.php')} variant="navy" size="sm" icon={<ArrowRight size={14} />}>Apply</Button>
                        <Button href="/admissions" variant="outline" size="sm">Entry requirements</Button>
                      </div>
                    </article>
                  </Reveal>
                ))}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Program Details" title="Our Academic Programs" subtitle="ISNM offers comprehensive nursing and midwifery programs designed to produce competent healthcare professionals." />
          <div className="program-detail-list">
            {DETAILED.map((p, i) => (
              <Reveal key={p.title} delay={i * 60}>
                <article className="program-detail">
                  <div className="program-detail__media">
                    <SmartImage src={p.image} alt={p.title} />
                    <span className="program-detail__badge">{p.duration}</span>
                  </div>
                  <div className="program-detail__body">
                    <p className="eyebrow">Program Overview</p>
                    <h3>{p.title}</h3>
                    <p className="program-detail__overview">{p.overview}</p>
                    <div className="program-detail__cols">
                      <div>
                        <h4>Entry Requirements</h4>
                        <ul>{p.entry.map((e) => <li key={e}>{e}</li>)}</ul>
                      </div>
                      <div>
                        <h4>Course Content</h4>
                        <ul className="program-detail__tags">{p.content.map((c) => <li key={c}>{c}</li>)}</ul>
                      </div>
                    </div>
                    <p className="program-detail__note">{p.note}</p>
                    <div className="program-card__actions" style={{ marginTop: 14 }}>
                      <Button href={phpUrl('application.php')} variant="navy" size="sm" icon={<ArrowRight size={14} />}>Apply Now</Button>
                      <Button href="/contact" variant="outline" size="sm">Talk to Admissions</Button>
                    </div>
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
        image={media('images/graduation-celebrations1.jpg')}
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
