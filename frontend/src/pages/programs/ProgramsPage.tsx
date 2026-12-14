import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  Clock,
  GraduationCap,
  HeartPulse,
  MapPin,
  Microscope,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Wallet,
} from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { usePrograms } from '@/hooks/useSiteData';
import { FALLBACK_PROGRAMS, PROGRAM_BLURBS, PROGRAM_FEATURES, dedupeProgrammes } from '@/data/programs';
import { media } from '@/utils/media';
import type { Program } from '@/types/content';

const HERO_SLIDES = [
  { src: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'), alt: 'ISNM graduands on graduation day' },
  { src: media('images/skills-lab-nurses.jpeg'), alt: 'Student nurses practising in the skills laboratory' },
  { src: media('images/students-in-class.jpg'), alt: 'Student nurses in a classroom session' },
  { src: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'), alt: 'Certificate nurses and midwives graduating' },
  { src: media('images/graduation-celebrations1.jpg'), alt: 'Graduates celebrating at ISNM' },
];

const IMAGE_BY_CODE: Record<string, string> = {
  CNN: media('images/students-in-class.jpg'),
  CNM: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'),
  DNM: media('images/skills-lab-nurses.jpeg'),
  DMM: media('images/diploma-2students.jpeg'),
  DNE: media('images/classes.JPG'),
  BNM: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'),
};

const DEFAULT_CARD_IMAGE = media('images/general-overview.jpeg');

const TYPE_ICON: Record<string, typeof GraduationCap> = {
  Certificate: BadgeCheck,
  Diploma: BookOpen,
  Degree: GraduationCap,
};

const SITES = [
  { name: 'Iganga Hospital', distance: '3 km from campus', beds: '200-bed capacity' },
  { name: 'Bugiri Hospital', distance: '30 km from campus', beds: '200-bed capacity' },
  { name: 'Tororo Hospital', distance: '50 km from campus', beds: '200-bed capacity' },
  { name: 'Busolwe Hospital', distance: '40 km from campus', beds: '200-bed capacity' },
  { name: 'Masafu Hospital', distance: '40 km from campus', beds: '200-bed capacity' },
  { name: 'Mbale Regional Referral Hospital', distance: '80 km from campus', beds: '300-bed capacity' },
];

const DETAILED = [
  {
    code: 'BNM',
    title: 'Bachelor of Science in Nursing',
    duration: '4 Years',
    overview:
      'The Bachelor of Science in Nursing is a four-year professional degree that prepares nurses for advanced clinical practice, leadership and research. It combines rigorous science, supervised hospital practice and community health experience, and is designed for school leavers as well as serving nurses who wish to upgrade their qualification.',
    entry: [
      'UACE (A Level) with at least two principal passes including Biology and Chemistry',
      'UCE (O Level) with credits in English, Mathematics, Biology, Chemistry and Physics, or the equivalent under the Lower Secondary curriculum',
      'Serving enrolled nurses and midwives may apply through the upgrading pathway with a recognised Diploma in Nursing or Midwifery and valid UNMC registration',
      'Attach certified copies of academic documents, professional licence where applicable and national identification',
      'Final grade thresholds and intake-specific requirements are confirmed by the admissions office',
    ],
    content: [
      'Advanced Anatomy and Physiology',
      'Pharmacology and Therapeutics',
      'Medical-Surgical Nursing',
      'Maternal and Child Health',
      'Community Health Nursing',
      'Mental Health Nursing',
      'Nursing Leadership and Management',
      'Research Methods and Evidence-Based Practice',
      'Supervised Clinical Practicum',
    ],
    note: 'Graduates are prepared for registered nurse licensure through the Uganda Nurses and Midwives Council (UNMC), subject to the council\'s current registration requirements, and for roles in clinical leadership, education and public health.',
    image: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'),
  },
  {
    code: 'CNN',
    title: 'Certificate in Nursing',
    duration: '2.5 Years',
    overview:
      'Our Certificate in Nursing programme provides comprehensive nursing education, combining theoretical knowledge with practical clinical experience. Students are trained to provide quality nursing care in a range of healthcare settings.',
    entry: [
      'Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics with at least a pass or D for candidates of the new Lower Secondary curriculum',
      'This MUST be obtained at the same sitting',
      '"A" Level is an added advantage',
      "Attach copies of both O' and A' Level results/certificates",
    ],
    content: [
      'Anatomy and Physiology',
      'Pharmacology',
      'Medical Surgical Nursing',
      'Community Health Nursing',
      'Mental Health Nursing',
      'Pediatric Nursing',
      'Research Methodology',
      'Clinical Practicum',
    ],
    note: 'Students gain hands-on experience at major hospitals including Iganga, Bugiri, Busolwe, Tororo, Masafu and Mbale Regional Referral hospitals.',
    image: media('images/skills-lab-nurses.jpeg'),
  },
  {
    code: 'CNM',
    title: 'Certificate in Midwifery',
    duration: '2.5 Years',
    overview:
      'Our Certificate in Midwifery programme specialises in maternal and child health, preparing students to provide comprehensive midwifery care including antenatal, intrapartum and postnatal services.',
    entry: [
      'Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics with at least a pass or D for candidates of the new Lower Secondary curriculum',
      'This MUST be obtained at the same sitting',
      '"A" Level is an added advantage',
      "Attach copies of both O' and A' Level results/certificates",
    ],
    content: [
      'Midwifery Foundations',
      'Antenatal Care',
      'Intrapartum Care',
      'Postnatal Care',
      'Newborn Care',
      'Family Planning',
      'High Risk Pregnancy Management',
      'Clinical Practicum',
    ],
    note: 'Extensive hands-on training in delivery rooms and maternity wards at partner hospitals, ensuring students gain practical experience in real delivery situations.',
    image: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'),
  },
  {
    code: 'DNM-EXT',
    title: 'Diploma in Nursing - Extension',
    duration: '1.5 Years',
    overview:
      'This extension programme is designed for enrolled nurses who wish to upgrade to diploma level, providing advanced nursing knowledge and leadership skills.',
    entry: [
      'Must have qualified as an Enrolled Nurse from a recognised institution',
      'Must have a pass slip and a certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)',
      'Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)',
      'Must have an experience of two (2) years in the field',
    ],
    content: [
      'Advanced Nursing Concepts',
      'Nursing Leadership and Management',
      'Advanced Medical Surgical Nursing',
      'Research and Evidence-Based Practice',
      'Healthcare Ethics and Law',
      'Quality Improvement in Healthcare',
      'Teaching and Supervision Skills',
    ],
    note: 'Graduates can work as senior nurses, nursing officers and nurse managers, and pursue further education to become nurse educators or advanced practice nurses.',
    image: media('images/students-in-class.jpg'),
  },
  {
    code: 'DMM-EXT',
    title: 'Diploma in Midwifery - Extension',
    duration: '1.5 Years',
    overview:
      'This extension programme is designed for enrolled midwives who wish to upgrade to diploma level, providing advanced midwifery skills and specialised knowledge in maternal health.',
    entry: [
      'Must have qualified as an Enrolled Midwife from a recognised institution',
      'Must have a pass slip and a certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)',
      'Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)',
      'Must have an experience of two (2) years in the field',
    ],
    content: [
      'Advanced Midwifery Practice',
      'High Risk Obstetrics',
      'Neonatal Intensive Care',
      'Gynaecological Nursing',
      'Midwifery Research',
      'Healthcare Management',
      'Reproductive Health Policy',
    ],
    note: 'Graduates can work as senior midwives, maternity ward managers and reproductive health specialists, and pursue roles in healthcare policy and administration.',
    image: media('images/diploma-2students.jpeg'),
  },
  {
    code: 'DNE',
    title: 'Diploma in Nursing Education',
    duration: '2 Years',
    overview:
      'The Diploma in Nursing Education prepares experienced nurses to teach, mentor and assess the next generation of health workers. The programme combines education theory with supervised teaching practice in clinical and classroom settings.',
    entry: [
      'Must be a registered nurse with a valid practising licence from the Uganda Nurses and Midwives Council (UNMC)',
      'Must hold a Diploma in Nursing or its equivalent from a recognised institution',
      'Must have at least two (2) years of post-qualification clinical experience',
      'Attach copies of academic documents, practising licence and evidence of experience',
    ],
    content: [
      'Foundations of Nursing Education',
      'Teaching and Learning Methods',
      'Curriculum Development',
      'Assessment and Evaluation',
      'Clinical Mentorship and Supervision',
      'Educational Leadership',
      'Supervised Teaching Practicum',
    ],
    note: 'Graduates become nurse educators, clinical instructors and tutors in nursing schools and hospital training departments.',
    image: media('images/classes.JPG'),
  },
];

const TRAINING = [
  'Each semester, students spend 8 weeks at practicum sites.',
  'Clinical mentors at partner hospitals provide daily supervision.',
  'Students rotate through partner hospitals during their training.',
];

const STEPS = [
  { title: 'Explore your programme', text: 'Compare pathways and confirm the entry requirements for your chosen programme.' },
  { title: 'Complete the application', text: 'Complete the online application form and attach the required academic documents.' },
  { title: 'Review and verification', text: 'Admissions reviews your records and verifies the information you submitted.' },
  { title: 'Offer and registration', text: 'Successful applicants receive an offer and a registration guide for the intake.' },
];

const ugx = (value: number | null | undefined): string =>
  value === null || value === undefined
    ? 'On request'
    : new Intl.NumberFormat('en-UG', { style: 'currency', currency: 'UGX', maximumFractionDigits: 0 }).format(value);

function ProgrammeHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  return (
    <section
      className="program-hero"
      aria-label="Academic programmes at Iganga School of Nursing and Midwifery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="program-hero__media" aria-hidden="true">
        {HERO_SLIDES.map((slide, position) => (
          <SmartImage
            key={slide.src}
            src={slide.src}
            alt=""
            eager={position === 0}
            sizes="100vw"
            className={`program-hero__img${position === index ? ' is-active' : ''}`}
          />
        ))}
        <span className="program-hero__veil" />
      </div>
      <div className="program-hero__ambient" aria-hidden="true">
        <span className="program-hero__orb program-hero__orb--a" />
        <span className="program-hero__orb program-hero__orb--b" />
        <span className="program-hero__grid" />
      </div>

      <Container className="program-hero__inner">
        <p className="eyebrow eyebrow--light">Academic programmes</p>
        <h1 className="program-hero__title">
          Where compassion becomes <em>clinical mastery</em>.
        </h1>
        <p className="program-hero__subtitle">
          Rigorous classroom learning, modern skills laboratories and supervised practice in partner
          hospitals — accredited pathways into a healthcare career that changes lives.
        </p>

        <div className="program-hero__actions">
          <Button to="/apply" variant="gold" size="lg" icon={<ArrowRight size={18} />}>
            Apply now
          </Button>
          <Button href="#catalogue" variant="glass" size="lg" icon={<GraduationCap size={18} />}>
            Explore the catalogue
          </Button>
        </div>

        <ul className="program-hero__chips">
          <li><ShieldCheck size={15} aria-hidden="true" /> UNMEB accredited</li>
          <li><Stethoscope size={15} aria-hidden="true" /> Partner-hospital practice</li>
          <li><Microscope size={15} aria-hidden="true" /> Modern skills laboratories</li>
        </ul>
      </Container>


    </section>
  );
}

export default function ProgramsPage() {
  const { data, isLoading } = usePrograms();
  const programmes = dedupeProgrammes(data && data.length > 0 ? data : isLoading ? [] : FALLBACK_PROGRAMS);
  const [typeFilter, setTypeFilter] = useState('All');

  const typeOptions = useMemo(() => {
    const types = Array.from(new Set(programmes.map((programme) => programme.type ?? 'Programme')));
    return ['All', ...types];
  }, [programmes]);

  const visible = useMemo(
    () => (typeFilter === 'All' ? programmes : programmes.filter((p) => (p.type ?? 'Programme') === typeFilter)),
    [programmes, typeFilter],
  );

  const counts = useMemo(() => {
    const base: Record<string, number> = { All: programmes.length };
    programmes.forEach((programme) => {
      const key = programme.type ?? 'Programme';
      base[key] = (base[key] ?? 0) + 1;
    });
    return base;
  }, [programmes]);

  return (
    <>
      <ProgrammeHero />

      <section className="section section--white programs-catalogue" id="catalogue">
        <Container>
          <SectionHeading
            eyebrow="Programme catalogue"
            title="Choose the pathway that fits your calling"
            subtitle="Quality healthcare education for tomorrow's professionals. The catalogue is loaded live from the school records."
          />

          <div className="program-filter" role="tablist" aria-label="Filter programmes by level">
            {typeOptions.map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={typeFilter === type}
                className={`program-filter__pill${typeFilter === type ? ' is-active' : ''}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
                <span className="program-filter__count">{counts[type] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="program-grid program-grid--cinematic">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div key={`p-skeleton-${index}`} className="skeleton skeleton-card" />
                ))
              : visible.map((programme: Program, index: number) => {
                  const TypeIcon = TYPE_ICON[programme.type ?? ''] ?? GraduationCap;
                  return (
                    <Reveal key={`${programme.code}-${programme.id}`} delay={index * 55}>
                      <article className="program-card program-card--media">
                        <div className="program-card__media">
                          <SmartImage
                            src={IMAGE_BY_CODE[programme.code] ?? DEFAULT_CARD_IMAGE}
                            alt={`${programme.name} at ISNM`}
                            className="program-card__img"
                            sizes="(max-width: 720px) 100vw, 33vw"
                          />
                          <span className="program-card__scrim" aria-hidden="true" />
                          <span className="program-card__code">{programme.code}</span>
                          <span className="program-card__tag">
                            <TypeIcon size={13} aria-hidden="true" />
                            {programme.type ?? 'Programme'}
                          </span>
                        </div>
                        <div className="program-card__panel">
                          <h3 className="program-card__title">{programme.name}</h3>
                          <p className="program-card__lead">
                            {PROGRAM_BLURBS[programme.code] ??
                              'A healthcare programme designed to develop competent, compassionate professionals.'}
                          </p>
                          <ul className="program-card__features">
                            {(PROGRAM_FEATURES[programme.code] ?? []).slice(0, 2).map((feature) => (
                              <li key={feature}>
                                <Sparkles size={13} aria-hidden="true" /> {feature}
                              </li>
                            ))}
                          </ul>
                          <p className="program-card__meta">
                            <span><Clock size={14} aria-hidden="true" /><strong>{programme.durationYears ?? 'N/A'} years</strong></span>
                            <span><Wallet size={14} aria-hidden="true" />{ugx(programme.totalFee)}</span>
                          </p>
                          <div className="program-card__actions">
                            <Button to="/apply" variant="navy" size="sm" icon={<ArrowRight size={14} />}>
                              Apply
                            </Button>
                            <Button to="/admissions" variant="outline" size="sm">
                              Entry requirements
                            </Button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
          </div>
          {!isLoading && visible.length === 0 ? (
            <p className="program-empty">No programmes in this category right now. Please check back soon.</p>
          ) : null}
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Programme pathways"
            title="A closer look at each pathway"
            subtitle="Entry requirements, course content and clinical expectations for our flagship programmes."
          />
          <div className="program-pathways">
            {DETAILED.map((programme, index) => (
              <Reveal key={programme.title} delay={index * 60}>
                <article className={`program-pathway${index % 2 === 1 ? ' program-pathway--reverse' : ''}`}>
                  <div className="program-pathway__media">
                    <SmartImage src={programme.image} alt={programme.title} className="program-pathway__img" />
                    <span className="program-pathway__badge">{programme.duration}</span>
                    <span className="program-pathway__code">{programme.code.replace('-EXT', '')}</span>
                  </div>
                  <div className="program-pathway__body">
                    <p className="eyebrow">Programme overview</p>
                    <h3>{programme.title}</h3>
                    <p className="program-pathway__overview">{programme.overview}</p>
                    <div className="program-pathway__cols">
                      <div>
                        <h4>Entry requirements</h4>
                        <ul className="program-pathway__entry">
                          {programme.entry.map((item) => (
                            <li key={item}><BadgeCheck size={15} aria-hidden="true" />{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4>Course content</h4>
                        <ul className="program-pathway__tags">
                          {programme.content.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <p className="program-pathway__note">{programme.note}</p>
                    <div className="program-pathway__actions">
                      <Button to="/apply" variant="navy" size="sm" icon={<ArrowRight size={14} />}>
                        Apply now
                      </Button>
                      <Button to="/contact" variant="outline" size="sm">
                        Talk to admissions
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Clinical training"
            title="Clinical practicum sites"
            subtitle="ISNM has entered into Memoranda of Understanding with major hospitals to provide students with hands-on practical experience."
          />
          <div className="clinical-grid">
            {SITES.map((site, index) => (
              <Reveal key={site.name} delay={index * 45}>
                <article className="clinical-card">
                  <span className="clinical-card__icon"><MapPin size={20} aria-hidden="true" /></span>
                  <div>
                    <h3>{site.name}</h3>
                    <p>{site.distance}</p>
                    <span className="clinical-card__meta"><HeartPulse size={13} aria-hidden="true" /> {site.beds}</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--paper">
        <Container>
          <SectionHeading eyebrow="Clinical training structure" title="How clinical learning works" />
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

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Admission process" title="Four steps to enrolment" />
          <div className="feature-grid feature-grid--four">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 60}>
                <FeatureCard icon={<Users size={22} />} index={`0${index + 1}`} title={step.title}>
                  <p>{step.text}</p>
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Take the next step"
        title="Take the next step in your healthcare career"
        image={media('images/graduation-celebrations1.jpg')}
        actions={
          <>
            <Button to="/apply" variant="gold" icon={<ArrowRight size={16} />}>
              Begin your application
            </Button>
            <Button to="/contact" variant="glass">Talk to admissions</Button>
          </>
        }
      />
    </>
  );
}
