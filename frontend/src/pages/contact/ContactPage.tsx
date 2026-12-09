import { useState, type FormEvent } from 'react';
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Reveal } from '@/components/common/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PageHero } from '@/components/pages/PageHero';
import { CtaBand } from '@/components/pages/CtaBand';
import { publicApi } from '@/services/api/public';
import { media, phpUrl } from '@/utils/media';

const PHONES = [
  { label: 'Principal', value: '+256 782 990 403' },
  { label: 'Deputy Principal', value: '0782 633 253' },
  { label: 'Director', value: '0753 393 340' },
  { label: 'HRM', value: '+256 703 999 796' },
];

const EMAILS = [
  { label: 'General', value: 'info@igangaschoolofnursingandmidwifery.ac.ug' },
  { label: 'Admissions', value: 'admissions@igangaschoolofnursingandmidwifery.ac.ug' },
  { label: 'Registrar', value: 'registrar@igangaschoolofnursingandmidwifery.ac.ug' },
];

type Status = { kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string };

export default function ContactPage() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website: '',
  });

  const update = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: 'sending' });
    try {
      await publicApi.sendContact(form);
      setStatus({ kind: 'ok', message: 'Thank you! Your message has been sent. We will get back to you shortly.' });
      setForm({ firstName: '', lastName: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Sorry, something went wrong. Please try again or call us.',
      });
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Our Contact Information"
        subtitle="Get in touch with Iganga School of Nursing and Midwifery, we are here to help and answer any questions you may have."
        image={media('images/school.JPG')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="section section--white">
        <Container>
          <div className="contact-grid">
            <div className="contact-stack">
              <Reveal>
                <div className="contact-card">
                  <span className="contact-card__icon"><MapPin size={20} /></span>
                  <div>
                    <h3>Our location</h3>
                    <p>P.O. Box 418, Iganga, Uganda</p>
                    <p>Before C.M.S Trading Centre</p>
                    <p>Along Jinja,Iganga Highway, after Nekoli Guest House</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={60}>
                <div className="contact-card">
                  <span className="contact-card__icon"><Phone size={20} /></span>
                  <div>
                    <h3>Phone numbers</h3>
                    {PHONES.map((phone) => (
                      <p key={phone.label}>
                        {phone.label}: <a href={`tel:${phone.value.replace(/[^+\d]/g, '')}`}>{phone.value}</a>
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <div className="contact-card">
                  <span className="contact-card__icon"><Mail size={20} /></span>
                  <div>
                    <h3>Email us</h3>
                    {EMAILS.map((email) => (
                      <p key={email.label}>
                        {email.label}: <a href={`mailto:${email.value}`}>{email.value}</a>
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={180}>
                <div className="contact-card">
                  <span className="contact-card__icon"><MessageCircle size={20} /></span>
                  <div>
                    <h3>Message the Director directly</h3>
                    <p>Send a WhatsApp message straight to the Director of ISNM.</p>
                    <p>
                      <a href="https://wa.me/256784341555" target="_blank" rel="noopener noreferrer">
                        +256 784 341 555 (WhatsApp) <ArrowRight size={13} />
                      </a>
                    </p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={240}>
                <div className="contact-card">
                  <span className="contact-card__icon"><Clock size={20} /></span>
                  <div>
                    <h3>Office hours</h3>
                    <p>Administrative Office & Admissions Office are open during normal working hours.</p>
                    <p>Please call ahead to confirm availability before visiting.</p>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <form className="form-panel" onSubmit={onSubmit} noValidate>
                <h2>Send us a message</h2>
                <p>Fill out the form below and we will get back to you as soon as possible.</p>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="firstName">First name</label>
                    <input id="firstName" name="firstName" value={form.firstName} onChange={update('firstName')} required autoComplete="given-name" />
                  </div>
                  <div className="field">
                    <label htmlFor="lastName">Last name</label>
                    <input id="lastName" name="lastName" value={form.lastName} onChange={update('lastName')} required autoComplete="family-name" />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="email">Email address</label>
                    <input id="email" name="email" type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
                  </div>
                  <div className="field">
                    <label htmlFor="phone">Phone number</label>
                    <input id="phone" name="phone" type="tel" value={form.phone} onChange={update('phone')} required autoComplete="tel" placeholder="0700123456" />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="subject">Subject</label>
                  <input id="subject" name="subject" value={form.subject} onChange={update('subject')} required />
                </div>

                <div className="field">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" name="message" value={form.message} onChange={update('message')} required />
                </div>

                {/* Honeypot, hidden from users, catches bots. */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={update('website')}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                />

                <button className="btn btn--gold btn--lg" type="submit" disabled={status.kind === 'sending'} style={{ width: '100%' }}>
                  <span className="btn__icon" aria-hidden="true"><Send size={16} /></span>
                  <span>{status.kind === 'sending' ? 'Sendingâ€¦' : 'Send message'}</span>
                </button>

                {status.kind === 'ok' ? <p className="form-status form-status--ok" role="status">{status.message}</p> : null}
                {status.kind === 'error' ? <p className="form-status form-status--error" role="alert">{status.message}</p> : null}

                <p className="form-note">
                  Prefer email? Write to <a href="mailto:info@igangaschoolofnursingandmidwifery.ac.ug">info@igangaschoolofnursingandmidwifery.ac.ug</a>.
                </p>
              </form>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container>
          <SectionHeading
            eyebrow="Find Us"
            title="Visit ISNM"
            subtitle="Located in the heart of Iganga Town, Eastern Uganda, our campus provides easy access to quality healthcare education."
          />
          <div className="split">
            <Reveal className="split__media">
              <iframe
                title="Map of Iganga, Uganda"
                src="https://www.google.com/maps?q=Iganga%2C%20Uganda&output=embed"
                style={{ width: '100%', height: 360, border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </Reveal>
            <Reveal delay={120}>
              <div className="prose">
                <p><strong>Postal address:</strong> P.O. Box 418, Iganga, Uganda</p>
                <p><strong>Directions:</strong> Before C.M.S Trading Centre, along the Jinja,Iganga Highway, after Nekoli Guest House.</p>
                <p>
                  For admissions enquiries, use the admissions office contacts above. For general enquiries,
                  call the Principalâ€™s office or send us a message using the form.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Ready to join ISNM?"
        title="Apply now or support our mission"
        image={media('images/graduation-celebrations5.jpg')}
        actions={
          <>
            <Button href={phpUrl('application.php')} variant="gold" icon={<ArrowRight size={16} />}>
              Apply Now
            </Button>
            <Button href="/donate" variant="glass">Support ISNM</Button>
          </>
        }
      >
        <p>Apply now or support our mission to train the next generation of healthcare professionals.</p>
      </CtaBand>
    </>
  );
}
