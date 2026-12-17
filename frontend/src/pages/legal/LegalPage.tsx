import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { Reveal } from '@/components/common/Reveal';
import { asset } from '@/utils/media';
import type { LegalDoc } from './legalContent';

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHero
        eyebrow={doc.eyebrow}
        title={doc.title}
        subtitle={doc.summary}
        image={doc.image}
        crumbs={[{ label: 'Home', to: '/' }, { label: doc.title }]}
      />

      <section className="section section--white legal">
        <Container className="legal__layout">
          <Reveal>
          <aside className="legal__toc" aria-label="On this page">
            <p className="legal__toc-title">
              <ShieldCheck size={16} aria-hidden="true" /> On this page
            </p>
            <ol className="legal__toc-list">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.heading}</a>
                </li>
              ))}
            </ol>
            <p className="legal__updated">{doc.updated}</p>
          </aside>

          <div className="legal__content">
            <div className="legal__notice" role="note">
              <strong>Please note:</strong> this page is provided for review and approval. The institution’s
              official policy takes effect once approved and dated by management.
            </div>

            {doc.sections.map((section) => (
              <article key={section.id} id={section.id} className="legal__section">
                <h2>{section.heading}</h2>
                <div className="prose prose--wide">
                  {section.body.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  {section.list && section.list.length > 0 ? (
                    <ul className="legal__list">
                      {section.list.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            ))}

            <div className="legal__actions">
              <Button to="/contact" variant="navy" icon={<ArrowRight size={16} />}>
                Contact the school
              </Button>
              <Button to="/faq" variant="outline">
                Read the FAQ
              </Button>
            </div>
          </div>
          </Reveal>
        </Container>
      </section>

      <CtaBand
        eyebrow="Questions?"
        title="We are happy to help"
        image={asset('hero-2.jpg')}
        actions={
          <>
            <Button to="/contact" variant="gold" icon={<ArrowRight size={16} />}>
              Talk to us
            </Button>
            <Button to="/admissions" variant="glass">
              Admissions
            </Button>
          </>
        }
      />
    </>
  );
}
