import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api/client';
import { media } from '@/utils/media';

type PortalType = 'staff' | 'student';

interface LocationState {
  from?: string;
}

export default function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [type, setType] = useState<PortalType>(searchParams.get('type') === 'student' ? 'student' : 'staff');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as LocationState | null)?.from || '/dashboard';

  useEffect(() => {
    if (status === 'authenticated') {
      navigate(from, { replace: true });
    }
  }, [status, from, navigate]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password, type);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('We could not sign you in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__visual">
        <img className="auth__bg" src={media('images/diploma-graduates-on-gown-use-it-for-hero.jpg')} alt="" aria-hidden="true"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
        <div className="auth__overlay" />
        <div className="auth__visual-content">
          <Link to="/" className="auth__brand">
            <img src={media('images/school-logo-clean.png')} alt="ISNM" width={56} height={56}  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            <span>
              <strong>Iganga School of Nursing &amp; Midwifery</strong>
              <small>Chosen to Serve</small>
            </span>
          </Link>

          <div className="auth__pitch">
            <h2>One secure workspace for every role.</h2>
            <p>
              Students, lecturers, administrators and management each receive a workspace tailored to
              their responsibilities - with the records and tools they need.
            </p>
            <ul className="auth__points">
              <li><ShieldCheck size={17} /> Role-based access to your own modules</li>
              <li><ShieldCheck size={17} /> Secure sessions with the existing ISNM systems</li>
              <li><ShieldCheck size={17} /> Available on desktop, tablet and mobile</li>
            </ul>
          </div>

          <p className="auth__foot">Registered with the Ministry of Education &amp; Sports and the Uganda Nurses and Midwives Council.</p>
        </div>
      </div>

      <div className="auth__panel">
        <div className="auth__card">
          <Link to="/" className="auth__home-link">&larr; Back to website</Link>
          <h1>Sign in</h1>
          <p className="auth__subtitle">Access your ISNM portal.</p>

          <div className="auth__tabs" role="tablist" aria-label="Portal type">
            <button
              type="button"
              role="tab"
              aria-selected={type === 'staff'}
              className={`auth__tab${type === 'staff' ? ' is-active' : ''}`}
              onClick={() => setType('staff')}
            >
              Staff &amp; Management
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={type === 'student'}
              className={`auth__tab${type === 'student' ? ' is-active' : ''}`}
              onClick={() => setType('student')}
            >
              Student
            </button>
          </div>

          {error && (
            <div className="auth__error" role="alert">
              <AlertCircle size={17} /> <span>{error}</span>
            </div>
          )}

          <form className="auth__form" onSubmit={onSubmit}>
            <label className="auth__field">
              <span>{type === 'student' ? 'Index number or email' : 'Email address'}</span>
              <div className="auth__input">
                <Mail size={17} />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={type === 'student' ? 'ISNM/2026/0001 or email' : 'you@igangaschool.ac.ug'}
                />
              </div>
            </label>

            <label className="auth__field">
              <span>Password</span>
              <div className="auth__input">
                <Lock size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="auth__reveal"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="auth__submit" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'} <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth__help">
            <p>
              Trouble signing in?{' '}
              <Link to="/contact">Contact the school office</Link> so your account can be checked.
            </p>
            {type === 'student' && (
              <p>
                Forgot your password?{' '}
                <a href={media('student-forgot-password.php')}>Reset it here</a>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


