import { ArrowRight, CalendarDays, MapPin, Sparkles, Users, GraduationCap, BookOpen } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { FeatureCard } from '@/components/pages/FeatureCard';
import { CtaBand } from '@/components/pages/CtaBand';
import { useEvents } from '@/hooks/useSiteData';
import { media } from '@/utils/media';
import { formatDate, truncate } from '@/utils/format';

const RHYTHM = [
  { icon: Sparkles, title: 'Orientation', label: 'Welcome & induction', text: 'New students are introduced to the campus, programme expectations, student support and professional conduct.' },
  { icon: BookOpen, title: 'Academics', label: 'Skills & revision weeks', text: 'Focused practical sessions and guided revision help students prepare for assessments and clinical placement.' },
  { icon: Users, title: 'Community', label: 'Outreach activities', text: 'Students and staff join health education and service activities with communities around Iganga.' },
  { icon: GraduationCap, title: 'Ceremony', label: 'Graduation', text: 'Families, staff and partners gather to celebrate graduates as they begin their professional service.' },
];

export default function EventsPage() {
  const { data, isLoading } = useEvents();
  const events = data ?? [];

  return (
    <>
      <PageHero
        eyebrow="Events"
        title="Where our community meets."
        subtitle="Learning beyond the timetable, ceremonies, workshops and community activities that shape the ISNM experience."
        image={media('images/graduation-celebrations2.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Events' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading eyebrow="A year at ISNM" title="Learning beyond the timetable" />
          <div className="feature-grid feature-grid--four">
            {RHYTHM.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 60}>
                  <FeatureCard icon={<Icon size={22} />} title={`${item.title} · ${item.label}`}>
                    <p>{item.text}</p>
                  </FeatureCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading eyebrow="Calendar" title="Published events" />
          {isLoading ? (
            <div className="card-grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={`event-skeleton-${index}`} className="skeleton skeleton-card" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state">
              <p>Event details will be published here as the academic calendar is confirmed.</p>
            </div>
          ) : (
            <div className="card-grid">
              {events.map((event, index) => (
                <Reveal key={event.id} delay={index * 50}>
                  <article className="editorial-card">
                    <div className={`editorial-card__media${event.imageUrl ? '' : ' editorial-card__media--placeholder'}`}>
                      {event.imageUrl ? (
                        <SmartImage src={event.imageUrl} alt={event.title} />
                      ) : (
                        <CalendarDays size={40} aria-hidden="true" />
                      )}
                      {event.eventType ? <span className="editorial-card__tag">{event.eventType}</span> : null}
                    </div>
                    <div className="editorial-card__body">
                      <p className="editorial-card__date">
                        <CalendarDays size={14} aria-hidden="true" />
                        {formatDate(event.eventDate)}
                        {event.eventTime ? ` · ${event.eventTime}` : ''}
                      </p>
                      <h3 className="editorial-card__title">{event.title}</h3>
                      {event.shortDescription || event.description ? (
                        <p className="editorial-card__excerpt">
                          {event.shortDescription ?? truncate(event.description ?? '', 160)}
                        </p>
                      ) : null}
                      {event.location ? (
                        <p className="editorial-card__date" style={{ color: 'var(--ink-400)' }}>
                          <MapPin size={14} aria-hidden="true" />
                          {event.location}
                        </p>
                      ) : null}
                      {event.registrationUrl ? (
                        <Button href={event.registrationUrl} variant="outline" size="sm" icon={<ArrowRight size={14} />}>
                          Register
                        </Button>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>

      <CtaBand
        eyebrow="Join us"
        title="Join us for a public event"
        image={media('images/graduates-hero2.jpg')}
        actions={
          <>
            <Button href="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Contact the school
            </Button>
            <Button href="/news" variant="glass">News & announcements</Button>
          </>
        }
      >
        <p>Turn interest into a career in care. Our doors are open to prospective students, families and partners.</p>
      </CtaBand>
    </>
  );
}
