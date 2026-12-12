import { ArrowRight, BookOpen, GraduationCap, LayoutDashboard, Lock, ShieldCheck, Users } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { asset, phpUrl } from '@/utils/media';

const PORTALS = [
  {
    icon: GraduationCap,
    title: 'Student Portal',
    text: 'Access your student account, academic records, fees information and school communications.',
    to: '/login?type=student',
    href: undefined,
    label: 'Student login',
  },
  {
    icon: BookOpen,
    title: 'Student Library Portal',
    text: 'Sign in to the library portal for learning and reference resources.',
    to: undefined,
    href: phpUrl('student-library-portal.php'),
    label: 'Library login',
  },
  {
    icon: Users,
    title: 'Staff Portal',
    text: 'Staff and faculty access to administrative tools, records and internal systems.',
    to: '/login?type=staff',
    href: undefined,
    label: 'Staff login',
  },
  {
    icon: LayoutDashboard,
    title: 'School Management System',
    text: 'Secure administrative dashboard for authorised management and records operations.',
    to: '/login?type=staff',
    href: undefined,
    label: 'Management login',
  },
];

export default function PortalPage() {
  return (
    <>
      <PageHero
        eyebrow="Portals"
        title="Secure access for students and staff."
        subtitle="Sign in to your ISNM account to access records, resources and school systems."
        image={asset('about-building.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Portal' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="Choose your portal" title="Where would you like to sign in?" />
          <div className="feature-grid">
            {PORTALS.map((portal, index) => {
              const Icon = portal.icon;
              return (
                <Reveal key={portal.title} delay={index * 60}>
                  <article className="feature-card">
                    <span className="feature-card__icon"><Icon size={22} /></span>
                    <h3 className="feature-card__title">{portal.title}</h3>
                    <p className="feature-card__body">{portal.text}</p>
                    <Button to={portal.to} href={portal.href} variant="navy" icon={<Lock size={15} />}>
                      {portal.label}
                    </Button>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <div className="split">
            <Reveal>
              <p className="eyebrow">Account security</p>
              <SectionHeading align="left" title="Keep your account safe" />
              <div className="prose">
                <p>
                  Use your own credentials and never share your password. Always sign out when using a
                  shared or public computer. If you cannot sign in, contact the school office so your
                  account can be checked.
                </p>
                <ul>
                  <li>Sign in only through the official ISNM portal links.</li>
                  <li>Keep your contact details up to date with the registrar.</li>
                  <li>Report any suspicious activity to the school immediately.</li>
                </ul>
                <div className="cta-band__actions" style={{ marginTop: 18 }}>
                  <Button href="/contact" variant="navy" icon={<ShieldCheck size={16} />}>
                    Get account help
                  </Button>
                </div>
              </div>
            </Reveal>
            <Reveal className="split__media" delay={120}>
              <img src={asset('student-life.jpg')} alt="ISNM students" loading="lazy"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            </Reveal>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="New to ISNM?"
        title="Start your journey with us"
        image={asset('hero-2.jpg')}
        actions={
          <>
            <Button href="/admissions" variant="gold" icon={<ArrowRight size={16} />}>
              Admissions
            </Button>
            <Button href={phpUrl('application.php')} variant="glass">Apply now</Button>
          </>
        }
      />
    </>
  );
}


