import { ArrowRight, Camera, GraduationCap, HeartPulse, Stethoscope, Users, Building2 } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { Link } from 'react-router-dom';

const CATS = [
  { key: 'all', label: 'All Moments', icon: Camera, note: 'Campus, training, leadership and ceremonies' },
  { key: 'campus', label: 'Campus', icon: Building2, note: 'Our learning environment and facilities' },
  { key: 'students', label: 'Students', icon: Users, note: 'Classroom learning and student life' },
  { key: 'graduation', label: 'Graduation', icon: GraduationCap, note: 'Milestones and celebrations' },
  { key: 'leadership', label: 'Leadership', icon: Stethoscope, note: 'Governance and institutional direction' },
  { key: 'facilities', label: 'Facilities', icon: HeartPulse, note: 'Skills labs and clinical training spaces' },
] as const;

export function GalleryPreviewSection() {
  return (
    <section className="section gallery-preview" id="gallery">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Campus Moments"
            title="Life at ISNM"
            subtitle="Experience the spirit of Iganga School of Nursing & Midwifery. Explore our full gallery for campus life, clinical training, leadership, and graduation moments."
            align="center"
          />
        </Reveal>

        <div className="gallery-preview__category-grid">
          {CATS.map((c, idx) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.key} delay={idx * 50}>
                <Link className="gallery-preview__category-card" to={`/gallery?category=${c.key}`} aria-label={`Open ${c.label} gallery`}>
                  <span className="gallery-preview__category-icon"><Icon size={22} /></span>
                  <span className="gallery-preview__category-label">{c.label}</span>
                  <span className="gallery-preview__category-note">{c.note}</span>
                  <span className="gallery-preview__category-link">View gallery <ArrowRight size={14} /></span>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <div className="gallery-preview__cta" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 28 }}>
          <Button to="/gallery" variant="gold" icon={<ArrowRight size={16} />}>Open Full Gallery</Button>
          <Button to="/about" variant="outline">About ISNM</Button>
          <Button to="/contact" variant="outline">Contact Us</Button>
        </div>
      </Container>
    </section>
  );
}
