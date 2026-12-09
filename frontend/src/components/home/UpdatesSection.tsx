import { CalendarDays, Clock, MapPin, Newspaper } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { Skeleton } from '@/components/common/Skeleton';
import type { HomeEventItem, HomeNewsItem } from '@/types/content';
import { phpUrl } from '@/utils/media';

interface UpdatesSectionProps {
  events?: HomeEventItem[];
  news?: HomeNewsItem[];
  loading: boolean;
}

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const normalised = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value;
  const date = new Date(normalised);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatFull(value?: string | null) {
  const date = parseDate(value);
  if (!date) return null;
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function UpdatesSection({ events, news, loading }: UpdatesSectionProps) {
  const eventList = events ?? [];
  const newsList = news ?? [];

  return (
    <section className="section updates" aria-labelledby="updates-title">
      <Container>
        <SectionHeading
          eyebrow="Latest updates"
          title="News & Events"
          subtitle="Where our community meets, the school calendar and the newsroom."
          id="updates-title"
        />

        <div className="updates__block">
          <div className="updates__block-head">
            <h3>School calendar</h3>
            <a href={phpUrl('events.php')}>All events <span aria-hidden="true">â†’</span></a>
          </div>

          {loading ? (
            <div className="events__grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="event-card">
                  <Skeleton className="skeleton--line" />
                  <Skeleton className="skeleton--line skeleton--short" />
                </div>
              ))}
            </div>
          ) : eventList.length > 0 ? (
            <div className="events__grid">
              {eventList.map((event, position) => {
                const date = parseDate(event.eventDate);
                return (
                  <Reveal key={event.id} delay={position * 80}>
                    <a className="event-card" href={phpUrl('events.php')}>
                      <span className="event-card__date" aria-hidden="true">
                        <strong>{date ? date.getDate() : ''}</strong>
                        <em>{date ? new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date) : ''}</em>
                      </span>
                      <span className="event-card__body">
                        {event.eventType ? <span className="event-card__type">{event.eventType}</span> : null}
                        <h4>{event.title}</h4>
                        <span className="event-card__meta">
                          {formatFull(event.eventDate) ? (
                            <span><CalendarDays size={14} aria-hidden="true" /> {formatFull(event.eventDate)}</span>
                          ) : null}
                          {event.eventTime ? (
                            <span><Clock size={14} aria-hidden="true" /> {event.eventTime}</span>
                          ) : null}
                          {event.location ? (
                            <span><MapPin size={14} aria-hidden="true" /> {event.location}</span>
                          ) : null}
                        </span>
                      </span>
                    </a>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="empty-panel">
              <CalendarDays size={24} aria-hidden="true" />
              <p>No events are currently scheduled. Please check the events page for updates.</p>
            </div>
          )}
        </div>

        <div className="updates__block updates__block--news">
          <div className="updates__block-head">
            <h3>From the newsroom</h3>
            <a href={phpUrl('news.php')}>All news <span aria-hidden="true">â†’</span></a>
          </div>

          {loading ? (
            <div className="news__grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="news-card">
                  <Skeleton className="skeleton--media" />
                  <Skeleton className="skeleton--line" />
                  <Skeleton className="skeleton--line skeleton--short" />
                </div>
              ))}
            </div>
          ) : newsList.length > 0 ? (
            <div className="news__grid">
              {newsList.map((item, position) => (
                <Reveal key={`${item.source}-${item.id}`} delay={position * 80}>
                  <a
                    className="news-card"
                    href={phpUrl(
                      item.slug
                        ? `news.php?view=single&slug=${encodeURIComponent(item.slug)}`
                        : 'news.php',
                    )}
                  >
                    <span className="news-card__media">
                      {item.featuredImage ? (
                        <img src={item.featuredImage} alt={item.title} loading="lazy" decoding="async" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
                      ) : (
                        <span className="news-card__glyph" aria-hidden="true"><Newspaper size={26} /></span>
                      )}
                    </span>
                    <span className="news-card__body">
                      <span className="news-card__date">{formatFull(item.publishedAt)}</span>
                      <h4>{item.title}</h4>
                      {item.excerpt ? <p>{item.excerpt}</p> : null}
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <Newspaper size={24} aria-hidden="true" />
              <p>Newsroom highlights and official announcements are published here throughout the term.</p>
              <a href={phpUrl('news.php')}>Visit the newsroom</a>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
