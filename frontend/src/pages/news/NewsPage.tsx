import { ArrowRight, Bell, CalendarDays, Megaphone } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { SmartImage } from '@/components/common/SmartImage';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { useAnnouncements, useEvents, useNews } from '@/hooks/useSiteData';
import { media } from '@/utils/media';
import { formatDate, truncate } from '@/utils/format';

export default function NewsPage() {
  const news = useNews();
  const announcements = useAnnouncements();
  const events = useEvents();

  const newsItems = news.data ?? [];
  const announcementItems = announcements.data ?? [];
  const eventItems = events.data ?? [];
  const loading = news.isLoading || announcements.isLoading || events.isLoading;

  const feed = [
    ...newsItems.map((item) => ({
      id: `news-${item.id}`,
      title: item.title,
      excerpt: item.excerpt ?? '',
      image: item.featuredImage,
      date: item.publishedAt,
      tag: 'News',
      kind: 'news' as const,
    })),
    ...announcementItems.map((item) => ({
      id: `announcement-${item.id}`,
      title: item.title,
      excerpt: truncate(item.body, 180),
      image: null,
      date: item.publishedAt,
      tag: item.priority && item.priority !== 'Normal' ? item.priority : 'Announcement',
      kind: 'announcement' as const,
    })),
  ].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  return (
    <>
      <PageHero
        eyebrow="News & Events"
        title="News & Announcements"
        subtitle="Stay updated with the latest news, announcements and events from Iganga School of Nursing and Midwifery."
        image={media('images/graduation-celebrations3.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'News & Events' }]}
      />

      <section className="section section--white">
        <Container>
          <SectionHeading
            eyebrow="Stay informed"
            title="Latest news and announcements"
            subtitle="Official updates from the school are published here. Check back regularly for examination schedules, clinical placement guidance and community activities."
          />

          {loading ? (
            <div className="card-grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={`news-skeleton-${index}`} className="skeleton skeleton-card" />
              ))}
            </div>
          ) : feed.length === 0 ? (
            <div className="empty-state">
              <Megaphone size={28} style={{ margin: '0 auto 12px', color: 'var(--gold-700)' }} />
              <p>News, announcements and event highlights are published here throughout the academic year.</p>
            </div>
          ) : (
            <div className="card-grid">
              {feed.map((item, index) => (
                <Reveal key={item.id} delay={index * 40}>
                  <article className="editorial-card">
                    <div className={`editorial-card__media${item.image ? '' : ' editorial-card__media--placeholder'}`}>
                      {item.image ? (
                        <SmartImage src={item.image} alt={item.title} />
                      ) : (
                        <Bell size={40} aria-hidden="true" />
                      )}
                      <span className="editorial-card__tag">{item.tag}</span>
                    </div>
                    <div className="editorial-card__body">
                      {item.date ? (
                        <p className="editorial-card__date">
                          <CalendarDays size={14} aria-hidden="true" />
                          {formatDate(item.date)}
                        </p>
                      ) : null}
                      <h3 className="editorial-card__title">{item.title}</h3>
                      {item.excerpt ? <p className="editorial-card__excerpt">{item.excerpt}</p> : null}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Calendar"
            title="Upcoming & recent events"
            subtitle="Ceremonies, workshops and community activities that bring our community together."
          />
          {eventItems.length === 0 ? (
            <div className="empty-state">
              <p>Event details will be published here as the academic calendar is confirmed.</p>
            </div>
          ) : (
            <div className="card-grid">
              {eventItems.map((event, index) => (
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
                        {event.eventTime ? ` \u00b7 ${event.eventTime}` : ''}
                      </p>
                      <h3 className="editorial-card__title">{event.title}</h3>
                      {event.shortDescription || event.description ? (
                        <p className="editorial-card__excerpt">
                          {event.shortDescription ?? truncate(event.description ?? '', 160)}
                        </p>
                      ) : null}
                      {event.location ? (
                        <p className="editorial-card__excerpt" style={{ WebkitLineClamp: 1 }}>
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
        eyebrow="Never miss an update"
        title="Follow ISNM for the latest news and events"
        image={media('images/students.jpg')}
        actions={
          <>
            <Button to="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Contact the school
            </Button>
            <Button to="/events" variant="glass">View events</Button>
          </>
        }
      />
    </>
  );
}
