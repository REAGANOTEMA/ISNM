import { Quote, Star } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Reveal } from '@/components/common/Reveal';
import { Skeleton } from '@/components/common/Skeleton';
import type { HomeTestimonial } from '@/types/content';

interface TestimonialsSectionProps {
  items?: HomeTestimonial[];
  loading: boolean;
}

const ROLE_LABEL: Record<string, string> = {
  alumni: 'Alumni',
  student: 'Student',
  partner: 'Partner',
  staff: 'Staff',
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function TestimonialsSection({ items, loading }: TestimonialsSectionProps) {
  const list = items ?? [];

  return (
    <section className="section testimonials" aria-labelledby="testimonials-title">
      <Container>
        <SectionHeading
          eyebrow="Testimonials"
          title="What Our Community Says"
          subtitle="Voices from our alumni, students and healthcare partners."
          id="testimonials-title"
        />

        {loading ? (
          <div className="testimonials__grid">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="testimonial-card">
                <Skeleton className="skeleton--line" />
                <Skeleton className="skeleton--line" />
                <Skeleton className="skeleton--line skeleton--short" />
              </div>
            ))}
          </div>
        ) : list.length > 0 ? (
          <div className="testimonials__grid">
            {list.map((item, position) => (
              <Reveal key={item.id} delay={position * 80}>
                <figure className="testimonial-card">
                  <Quote className="testimonial-card__quote" size={30} aria-hidden="true" />
                  <div className="testimonial-card__stars" aria-label={`${item.rating ?? 5} out of 5 stars`}>
                    {Array.from({ length: item.rating ?? 5 }).map((_, star) => (
                      <Star key={star} size={15} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote>{item.content}</blockquote>
                  <figcaption>
                    <span className="testimonial-card__avatar" aria-hidden="true">{initials(item.name)}</span>
                    <span>
                      <strong>{item.name}</strong>
                      <em>{item.title || ROLE_LABEL[item.role ?? ''] || 'ISNM community'}</em>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="testimonials__empty">
            Community testimonials will appear here as soon as they are published.
          </div>
        )}
      </Container>
    </section>
  );
}
