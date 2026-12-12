import { ArrowRight, CalendarDays, ClipboardList, FileText, GraduationCap, Library, Monitor, Stethoscope } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, phpUrl } from '@/utils/media';

const APPLICATION = [
  {
    icon: FileText,
    title: 'Application form',
    text: 'Complete the online application for your chosen nursing or midwifery programme.',
    href: phpUrl('application.php'),
    label: 'Open the form',
  },
  {
    icon: ClipboardList,
    title: 'Document checklist',
    text: 'Confirm the academic records, identification and additional documents required for the current intake.',
    href: '/admissions',
    label: 'View requirements',
  },
  {
    icon: GraduationCap,
    title: 'Programme information',
    text: 'Compare pathways and speak to the right person about entry requirements and career direction.',
    href: '/programs',
    label: 'Compare programmes',
  },
  {
    icon: Stethoscope,
    title: 'Clinical placement guide',
    text: 'Expectations, supervision and conduct for students preparing for placement rotations.',
    href: '/clinical-training',
    label: 'Read the guide',
  },
];

const PAGES = [
  { icon: Monitor, title: 'Student portal', text: 'Access your student account, records and school communications.', href: phpUrl('student-login.php') },
  { icon: Library, title: 'Facilities', text: 'See the classrooms, skills lab, library and clinical settings that support your studies.', href: '/facilities' },
  { icon: CalendarDays, title: 'Events', text: 'Check the calendar for workshops, ceremonies and community activities.', href: '/events' },
];

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Resources"
        title="Everything you need, in one place."
        subtitle="Prepare with confidence, application, registration and clinical placement guidance for current and prospective students."
        image={asset('facilities-library.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Resources' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Application & registration" title="Start with the essentials" />
          <div className="feature-grid feature-grid--two">
            {APPLICATION.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 60}>
                  <article className="feature-card">
                    <span className="feature-card__icon">
                      <Icon size={22} />
                    </span>
                    <h3 className="feature-card__title">{item.title}</h3>
                    <p className="feature-card__body">{item.text}</p>
                    <a className="editorial-card__more" href={item.href}>
                      {item.label} <ArrowRight size={14} />
                    </a>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Useful pages" title="Quick access" />
          <div className="feature-grid">
            {PAGES.map((page, index) => {
              const Icon = page.icon;
              return (
                <Reveal key={page.title} delay={index * 60}>
                  <a className="feature-card" href={page.href}>
                    <span className="feature-card__icon">
                      <Icon size={22} />
                    </span>
                    <h3 className="feature-card__title">{page.title}</h3>
                    <p className="feature-card__body">{page.text}</p>
                    <span className="editorial-card__more">
                      Open <ArrowRight size={14} />
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--white">
        <Container>
          <div className="split">
            <Reveal className="split__media">
              <img src={asset('facilities-library.jpg')} alt="ISNM library" loading="lazy"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            </Reveal>
            <Reveal delay={120}>
              <p className="eyebrow">From the school library</p>
              <SectionHeading align="left" title="Ask the school directly" />
              <div className="prose">
                <p>
                  If a requirement, date or process is unclear, contact the school before you apply
                  rather than guessing. Our offices are ready to help prospective students, current
                  students and partners.
                </p>
                <div className="cta-band__actions" style={{ marginTop: 18 }}>
                  <Button href="/contact" variant="navy" icon={<ArrowRight size={16} />}>
                    Contact the school
                  </Button>
                  <Button href={phpUrl('application.php')} variant="outline">
                    Apply now
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Need help?"
        title="We are here to guide you"
        image={asset('hero-2.jpg')}
        actions={
          <>
            <Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Talk to us
            </Button>
            <Button href="/admissions" variant="glass">Admissions</Button>
          </>
        }
      />
    </>
  );
}
