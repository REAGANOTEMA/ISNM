import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Lock,
  Phone,
  Printer,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { PageHero } from '@/components/pages/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { requestOtp, submitApplication, verifyOtp } from '@/services/api/applications';
import type { ApplicationSubmitResult } from '@/services/api/applications';

type Level = 'Certificate' | 'Diploma Extension';
type Course = 'Nursing' | 'Midwifery';
type Intake = 'January' | 'July';

interface FormState {
  firstName: string;
  surname: string;
  otherName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  phone: string;
  email: string;
  district: string;
  village: string;
  level: Level | '';
  course: Course | '';
  intake: Intake | '';
  previousSchool: string;
  uceIndexNumber: string;
  uceYear: string;
  uaceIndexNumber: string;
  uaceYear: string;
}

interface OtpState {
  sending: boolean;
  code: string;
  verifying: boolean;
  token: string;
  message: string;
  error: string;
  sentOnce: boolean;
}

const EMPTY_FORM: FormState = {
  firstName: '',
  surname: '',
  otherName: '',
  dateOfBirth: '',
  gender: '',
  nationality: 'Ugandan',
  phone: '',
  email: '',
  district: '',
  village: '',
  level: '',
  course: '',
  intake: '',
  previousSchool: '',
  uceIndexNumber: '',
  uceYear: '',
  uaceIndexNumber: '',
  uaceYear: '',
};

const STEPS = [
  { title: 'Personal details', hint: 'Who you are and how we can reach you' },
  { title: 'Programme', hint: 'Choose your level, course and intake' },
  { title: 'Documents', hint: 'Upload your photo and academic papers' },
  { title: 'Verify & submit', hint: 'Confirm your phone number, then send' },
];

const TEXT_FIELDS: (keyof FormState)[] = [
  'firstName', 'surname', 'otherName', 'dateOfBirth', 'gender', 'nationality',
  'phone', 'email', 'district', 'village', 'level', 'course', 'intake',
  'previousSchool', 'uceIndexNumber', 'uceYear', 'uaceIndexNumber', 'uaceYear',
];

const FILE_FIELDS = [
  { name: 'photo', label: 'Passport photograph', accept: 'image/*', required: true },
  { name: 'academicDocument', label: 'Academic document (results/certificate)', accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx', required: true },
  { name: 'uceCertificateDoc', label: 'UCE certificate (optional)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'uaceCertificateDoc', label: 'UACE certificate (optional)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'unmebResultSlip', label: 'UNMEB result slip (diploma extension)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'unmebCertificate', label: 'UNMEB certificate (diploma extension)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'enrolmentCertificate', label: 'Certificate of enrolment (diploma extension)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'practicingLicenseDoc', label: 'Valid practising licence (diploma extension)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
  { name: 'academicTranscript', label: 'Academic transcript (diploma extension)', accept: '.pdf,.jpg,.jpeg,.png', required: false },
];

function digits(value: string): string {
  return value.replace(/\D+/g, '');
}

export default function ApplyPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [otp, setOtp] = useState<OtpState>({
    sending: false, code: '', verifying: false, token: '', message: '', error: '', sentOnce: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ApplicationSubmitResult | null>(null);

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  const update = (key: keyof FormState) => (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    if (key === 'phone' && otp.token) {
      setOtp({ sending: false, code: '', verifying: false, token: '', message: '', error: '', sentOnce: false });
    }
  };

  const onFile = (name: string) => (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setFiles((current) => ({ ...current, [name]: file }));
  };

  const validateStep = (index: number): string => {
    if (index === 0) {
      if (!form.firstName.trim() || !form.surname.trim()) return 'Enter your first name and surname.';
      if (!form.dateOfBirth) return 'Enter your date of birth.';
      if (!form.gender) return 'Select your gender.';
      if (digits(form.phone).length < 9) return 'Enter a valid phone number.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.';
    }
    if (index === 1) {
      if (!form.level) return 'Choose your programme level.';
      if (!form.course) return 'Choose Nursing or Midwifery.';
      if (!form.intake) return 'Choose your intake period.';
    }
    if (index === 2) {
      if (!files.photo) return 'Upload your passport photograph.';
      if (!files.academicDocument) return 'Upload your academic document.';
    }
    return '';
  };

  const goNext = () => {
    const problem = validateStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setError('');
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sendCode = async () => {
    if (digits(form.phone).length < 9) {
      setOtp((o) => ({ ...o, error: 'Enter a valid phone number first.', message: '' }));
      return;
    }
    setOtp((o) => ({ ...o, sending: true, error: '', message: '', token: '' }));
    try {
      const response = await requestOtp(form.phone);
      const devNote = response.devCode ? ` Development code: ${response.devCode}` : '';
      setOtp((o) => ({
        ...o,
        sending: false,
        sentOnce: true,
        message: `A 6-digit code was sent to your phone.${devNote}`,
      }));
    } catch (err) {
      setOtp((o) => ({
        ...o,
        sending: false,
        error: err instanceof Error ? err.message : 'Could not send the verification code.',
      }));
    }
  };

  const confirmCode = async () => {
    if (!/^\d{6}$/.test(otp.code)) {
      setOtp((o) => ({ ...o, error: 'Enter the 6-digit code.', message: '' }));
      return;
    }
    setOtp((o) => ({ ...o, verifying: true, error: '', message: '' }));
    try {
      const response = await verifyOtp(form.phone, otp.code);
      setOtp((o) => ({
        ...o,
        verifying: false,
        token: response.token,
        message: 'Phone number verified. You can now submit your application.',
      }));
    } catch (err) {
      setOtp((o) => ({
        ...o,
        verifying: false,
        error: err instanceof Error ? err.message : 'That code could not be verified.',
      }));
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    for (let index = 0; index < 3; index++) {
      const problem = validateStep(index);
      if (problem) {
        setError(problem);
        setStep(index);
        return;
      }
    }
    if (!otp.token) {
      setError('Verify your phone number before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = new FormData();
      TEXT_FIELDS.forEach((key) => data.append(key, form[key]));
      FILE_FIELDS.forEach((field) => {
        const file = files[field.name];
        if (file) data.append(field.name, file);
      });
      data.append('verificationToken', otp.token);
      const response = await submitApplication(data);
      setResult(response);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not submit your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <>
        <PageHero
          eyebrow="Application received"
          title="Thank you — we have your application"
          subtitle="Keep your application number safe. The admissions office will contact you about the next steps."
          crumbs={[{ label: 'Home', to: '/' }, { label: 'Apply' }]}
          actions={<Button to="/admissions" variant="gold" icon={<ArrowRight size={16} />}>Back to admissions</Button>}
        />
        <section className="section">
          <Container>
            <Reveal>
            <div className="apply-success">
              <span className="apply-success__icon"><CheckCircle2 size={34} /></span>
              <h2>Application submitted successfully</h2>
              <p className="apply-success__number">{result.applicationNumber}</p>
              <dl>
                <div><dt>Applicant</dt><dd>{result.firstName} {result.surname}</dd></div>
                <div><dt>Programme</dt><dd>{result.programme}</dd></div>
                <div><dt>Intake</dt><dd>{result.intake}</dd></div>
                <div><dt>Submitted</dt><dd>{new Date(result.submittedAt.replace(' ', 'T')).toLocaleString()}</dd></div>
              </dl>
              <div className="apply-success__actions">
                <Button onClick={() => window.print()} variant="navy" icon={<Printer size={16} />}>Print this page</Button>
                <Button to="/" variant="outline" icon={<ArrowLeft size={16} />}>Return home</Button>
              </div>
              <p className="apply-success__note">
                A confirmation email has been sent to the address you provided. If you do not see it, please check your spam folder.
              </p>
            </div>
            </Reveal>
          </Container>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Admissions open"
        title="Apply to Iganga School of Nursing & Midwifery"
        subtitle="Complete the form below. Your phone number is verified by SMS before your application is accepted."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Admissions', to: '/admissions' }, { label: 'Apply' }]}
        highlights={['Certificate & Diploma Extension', 'Nursing & Midwifery', 'January / July intakes']}
        actions={<Button to="/admissions" variant="outline" icon={<ArrowLeft size={16} />}>Admissions overview</Button>}
      />

      <section className="section apply-section">
        <Container>
          <Reveal>
          <div className="apply-shell">
            <aside className="apply-steps" aria-label="Application progress">
              <div className="apply-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
              <ol>
                {STEPS.map((item, index) => (
                  <li
                    key={item.title}
                    className={index === step ? 'is-current' : index < step ? 'is-done' : ''}
                    aria-current={index === step ? 'step' : undefined}
                  >
                    <span className="apply-steps__dot">{index < step ? <BadgeCheck size={16} /> : index + 1}</span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.hint}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="apply-help">
                <ShieldCheck size={18} />
                <p>Your details are used only for admissions. Your phone number is verified to protect against fraudulent applications.</p>
              </div>
            </aside>

            <form className="form-panel apply-form" onSubmit={onSubmit} noValidate>
              {step === 0 ? (
                <div className="apply-step">
                  <h2>Personal details</h2>
                  <p>Tell us who you are and how the admissions office can reach you.</p>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="firstName">First name *</label>
                      <input id="firstName" value={form.firstName} onChange={update('firstName')} required autoComplete="given-name" />
                    </div>
                    <div className="field">
                      <label htmlFor="surname">Surname *</label>
                      <input id="surname" value={form.surname} onChange={update('surname')} required autoComplete="family-name" />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="otherName">Other names</label>
                      <input id="otherName" value={form.otherName} onChange={update('otherName')} autoComplete="additional-name" />
                    </div>
                    <div className="field">
                      <label htmlFor="dateOfBirth">Date of birth *</label>
                      <input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={update('dateOfBirth')} required />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="gender">Gender *</label>
                      <select id="gender" value={form.gender} onChange={update('gender')} required>
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="nationality">Nationality</label>
                      <input id="nationality" value={form.nationality} onChange={update('nationality')} autoComplete="country-name" />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="phone">Phone number *</label>
                      <input id="phone" type="tel" value={form.phone} onChange={update('phone')} required autoComplete="tel" placeholder="0700123456" />
                    </div>
                    <div className="field">
                      <label htmlFor="email">Email address *</label>
                      <input id="email" type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="village">Village / town</label>
                      <input id="village" value={form.village} onChange={update('village')} />
                    </div>
                    <div className="field">
                      <label htmlFor="district">District</label>
                      <input id="district" value={form.district} onChange={update('district')} />
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="apply-step">
                  <h2>Programme choice</h2>
                  <p>Choose the level, course and intake you are applying for.</p>
                  <div className="field-row field-row--3">
                    <div className="field">
                      <label htmlFor="level">Programme level *</label>
                      <select id="level" value={form.level} onChange={update('level')} required>
                        <option value="">Select level</option>
                        <option value="Certificate">Certificate Programme</option>
                        <option value="Diploma Extension">Diploma Extension Programme</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="course">Course *</label>
                      <select id="course" value={form.course} onChange={update('course')} required>
                        <option value="">Select course</option>
                        <option value="Nursing">Nursing</option>
                        <option value="Midwifery">Midwifery</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="intake">Intake *</label>
                      <select id="intake" value={form.intake} onChange={update('intake')} required>
                        <option value="">Select intake</option>
                        <option value="January">January</option>
                        <option value="July">July</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="previousSchool">Previous school / institution</label>
                    <input id="previousSchool" value={form.previousSchool} onChange={update('previousSchool')} />
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="uceIndexNumber">UCE index number</label>
                      <input id="uceIndexNumber" value={form.uceIndexNumber} onChange={update('uceIndexNumber')} placeholder="e.g. U1234/2020" />
                    </div>
                    <div className="field">
                      <label htmlFor="uceYear">UCE year</label>
                      <input id="uceYear" value={form.uceYear} onChange={update('uceYear')} inputMode="numeric" placeholder="2020" />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="uaceIndexNumber">UACE index number</label>
                      <input id="uaceIndexNumber" value={form.uaceIndexNumber} onChange={update('uaceIndexNumber')} placeholder="e.g. U5678/2022" />
                    </div>
                    <div className="field">
                      <label htmlFor="uaceYear">UACE year</label>
                      <input id="uaceYear" value={form.uaceYear} onChange={update('uaceYear')} inputMode="numeric" placeholder="2022" />
                    </div>
                  </div>
                  <p className="form-note">
                    Applicants for the Diploma Extension must also upload their UNMEB results, certificate of enrolment and a valid practising licence.
                  </p>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="apply-step">
                  <h2>Supporting documents</h2>
                  <p>Upload clear scans or photographs. PDF, JPG or PNG files are accepted.</p>
                  <div className="apply-docs">
                    {FILE_FIELDS.map((field) => {
                      const file = files[field.name];
                      return (
                        <label key={field.name} className={`apply-doc${file ? ' has-file' : ''}`}>
                          <span className="apply-doc__icon">{field.name === 'photo' ? <Upload size={18} /> : <FileText size={18} />}</span>
                          <span className="apply-doc__body">
                            <strong>{field.label}{field.required ? ' *' : ''}</strong>
                            <small>{file ? file.name : 'Click to choose a file (max 5 MB)'}</small>
                          </span>
                          <input type="file" accept={field.accept} onChange={onFile(field.name)} />
                        </label>
                      );
                    })}
                  </div>
                  <p className="form-note">Maximum file size: 2 MB for your photo and 5 MB for documents.</p>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="apply-step">
                  <h2>Verify your phone number</h2>
                  <p>
                    We will send a 6-digit code to <strong>{form.phone || 'your phone'}</strong>. Enter it below to
                    confirm your number before submitting.
                  </p>
                  <div className="apply-otp">
                    <div className="apply-otp__row">
                      <span className="apply-otp__icon"><Phone size={18} /></span>
                      <input
                        aria-label="Verification code"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit code"
                        value={otp.code}
                        onChange={(event) => setOtp((o) => ({ ...o, code: digits(event.target.value).slice(0, 6), error: '' }))}
                        disabled={!!otp.token}
                      />
                      {otp.token ? (
                        <span className="apply-otp__verified"><Lock size={15} /> Verified</span>
                      ) : (
                        <>
                          <Button onClick={sendCode} variant="outline" size="sm" loading={otp.sending} disabled={otp.verifying}>
                            {otp.sentOnce ? 'Resend code' : 'Send code'}
                          </Button>
                          <Button onClick={confirmCode} variant="navy" size="sm" loading={otp.verifying} disabled={otp.sending}>
                            Verify
                          </Button>
                        </>
                      )}
                    </div>
                    {otp.message ? <p className="form-status form-status--ok" role="status">{otp.message}</p> : null}
                    {otp.error ? <p className="form-status form-status--error" role="alert">{otp.error}</p> : null}
                  </div>

                  <div className="apply-summary">
                    <h3>Review</h3>
                    <dl>
                      <div><dt>Applicant</dt><dd>{form.firstName} {form.otherName} {form.surname}</dd></div>
                      <div><dt>Phone</dt><dd>{form.phone}</dd></div>
                      <div><dt>Email</dt><dd>{form.email}</dd></div>
                      <div><dt>Programme</dt><dd>{form.level || '—'} — {form.course || '—'}</dd></div>
                      <div><dt>Intake</dt><dd>{form.intake || '—'}</dd></div>
                      <div><dt>Documents</dt><dd>{Object.values(files).filter(Boolean).length} uploaded</dd></div>
                    </dl>
                  </div>
                </div>
              ) : null}

              {error ? <p className="form-status form-status--error" role="alert">{error}</p> : null}

              <div className="apply-actions">
                <Button onClick={goBack} variant="ghost" icon={<ArrowLeft size={16} />} disabled={step === 0 || submitting}>
                  Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button onClick={goNext} variant="gold" icon={<ArrowRight size={16} />}>
                    Continue
                  </Button>
                ) : (
                  <Button type="submit" variant="gold" size="lg" icon={<ShieldCheck size={18} />} loading={submitting} disabled={!otp.token}>
                    Submit application
                  </Button>
                )}
              </div>

              <p className="form-note">
                By submitting you confirm the information is accurate. Read our{' '}
                <Link to="/privacy">privacy notice</Link> and <Link to="/terms">terms</Link>.
              </p>
            </form>
          </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
