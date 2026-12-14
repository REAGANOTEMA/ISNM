import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Gavel,
  GraduationCap,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings as SettingsIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { registrarApi } from '@/services/api/registrar';
import { phpUrl } from '@/utils/media';
import type { DashboardModule } from '@/types/dashboard';
import type { StudentRecord } from '@/types/registrar';

/* ------------------------------------------------------------------ */
/* Module detection + section mapping                                 */
/* ------------------------------------------------------------------ */

export type RegistrarSection =
  | 'overview'
  | 'students'
  | 'admissions'
  | 'programs'
  | 'courses'
  | 'results'
  | 'attendance'
  | 'discipline'
  | 'calendar'
  | 'settings';

const REGISTRAR_ROUTE_HINTS = [
  'academic-registrar.php',
  'director-academics.php',
  'director-admissions.php',
  'student-registration.php',
  'student-records.php',
  'pending-students.php',
  'academic-calendar.php',
  'course-registration.php',
  'curriculum-management.php',
  'timetable.php',
  'exams-results.php',
  'grade-scales.php',
  'graduation-management.php',
  'research-projects.php',
  'accreditation.php',
  'quality-assurance.php',
  'partnerships.php',
  'lecturers.php',
  'senior-lecturers.php',
  'admission-letters.php',
  'intake-planning.php',
];

export function isRegistrarModule(module: Pick<DashboardModule, 'route' | 'href'>): boolean {
  const route = `${module.route || module.href || ''}`.toLowerCase();
  if (!route) return false;
  return REGISTRAR_ROUTE_HINTS.some((hint) => route.includes(hint));
}

export function sectionForModule(module: Pick<DashboardModule, 'title' | 'key'>): RegistrarSection {
  const t = `${module.title} ${module.key}`.toLowerCase();
  if (/(admission|applicant|pending student|intake planning|requirement|clearance)/.test(t)) return 'admissions';
  if (/(program|catalogue|curriculum|graduation|accreditation|quality assurance|partnership|linkage|research)/.test(t)) return 'programs';
  if (/(course|catalog|module outline|syllab|timetable|schedule|lecturer)/.test(t)) return 'courses';
  if (/(result|exam|grade|marks|transcript|gpa|grading)/.test(t)) return 'results';
  if (/(attendance|present|absent)/.test(t)) return 'attendance';
  if (/(discipline|conduct|misconduct|case)/.test(t)) return 'discipline';
  if (/(calendar|intake|semester|session|academic year)/.test(t)) return 'calendar';
  if (/(setting|config|notification)/.test(t)) return 'settings';
  if (/(student|register|record|enrol)/.test(t)) return 'students';
  return 'overview';
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

const money = (value: number | string | null | undefined): string => {
  const n = typeof value === 'string' ? Number(value) : value ?? 0;
  if (!Number.isFinite(n)) return 'UGX 0';
  return 'UGX ' + Math.round(n).toLocaleString('en-UG');
};

const formatDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const d = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const initials = (name: string | null | undefined): string => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
};

const text = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
};

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (/(active|enrolled|registered|continuing|approved|cleared|present|pass|passed|resolved|closed)/.test(s)) return 'green';
  if (/(pending|draft|review|open|partial|minor|warning)/.test(s)) return 'gold';
  if (/(suspended|inactive|archived|rejected|failed|overdue|absent|expelled|major)/.test(s)) return 'red';
  return 'navy';
}

/* ------------------------------------------------------------------ */
/* Shared presentational components                                   */
/* ------------------------------------------------------------------ */

type Tone = 'navy' | 'green' | 'gold' | 'red' | 'blue';

function StatCard({ label, value, hint, tone = 'navy' }: { label: string; value: string; hint?: string; tone?: Tone }) {
  return (
    <article className={`bursar-stat bursar-stat--${tone}`}>
      <span className="bursar-stat__value">{value}</span>
      <span className="bursar-stat__label">{label}</span>
      {hint && <span className="bursar-stat__hint">{hint}</span>}
    </article>
  );
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  const label = status && status.trim() ? status : 'Unknown';
  return <span className={`bursar-badge bursar-badge--${statusTone(label)}`}>{label}</span>;
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="dash-panel">
      <header className="dash-panel__head">
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

function Empty({ label }: { label: string }) {
  return <p className="dash-empty">{label}</p>;
}

function QueryState({
  isLoading,
  isError,
  error,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <div className="bursar-loading">
        <div className="dash-skeleton dash-skeleton--panel" />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="dash-state dash-state--inline">
        <AlertTriangle size={30} />
        <h2>Could not load records</h2>
        <p>{error instanceof Error ? error.message : 'Please try again.'}</p>
        <button type="button" className="dash-btn" onClick={onRetry}>
          <RefreshCw size={15} /> Retry
        </button>
      </div>
    );
  }
  return <>{children}</>;
}

function Pager({ page, total, perPage, onPage }: { page: number; total: number; perPage: number; onPage: (next: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  return (
    <div className="bursar-pager">
      <span>
        Page {page} of {pages} · {total.toLocaleString()} record{total === 1 ? '' : 's'}
      </span>
      <div className="bursar-pager__buttons">
        <button type="button" className="dash-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={15} /> Prev
        </button>
        <button type="button" className="dash-btn" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

function RateBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div className="registrar-rate">
      <div className="bursar-bar__track">
        <span className="bursar-bar__fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="registrar-rate__value">{Math.round(pct)}%</span>
    </div>
  );
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                           */
/* ------------------------------------------------------------------ */

function OverviewView() {
  const query = useQuery({
    queryKey: ['registrar', 'overview'],
    queryFn: ({ signal }) => registrarApi.getOverview(signal),
  });

  const data = query.data;
  const maxProgram = data ? Math.max(1, ...data.byProgram.map((p) => p.count)) : 1;
  const maxLevel = data ? Math.max(1, ...data.byLevel.map((p) => p.count)) : 1;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats">
            <StatCard label="Total Students" value={data.summary.students.toLocaleString()} hint={`${data.summary.activeStudents} active`} tone="navy" />
            <StatCard label="Programmes" value={String(data.summary.programs)} hint={`${data.summary.courses} courses`} tone="blue" />
            <StatCard label="Pending Admissions" value={String(data.summary.pendingAdmissions)} hint={`${data.summary.applicants} applicants`} tone="gold" />
            <StatCard label="Open Discipline" value={String(data.summary.openCases)} hint="Active cases" tone={data.summary.openCases > 0 ? 'red' : 'green'} />
          </div>

          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Female" value={data.summary.female.toLocaleString()} tone="green" />
            <StatCard label="Male" value={data.summary.male.toLocaleString()} tone="blue" />
            <StatCard label="Avg Attendance" value={`${data.summary.avgAttendance}%`} hint={`${data.summary.belowAttendance} below 75%`} tone={data.summary.avgAttendance >= 75 ? 'green' : 'red'} />
            <StatCard label="Outstanding Fees" value={money(data.summary.outstanding)} hint={`${money(data.summary.collected)} collected`} tone="gold" />
          </div>

          <div className="bursar-split">
            <Panel title="Students by Programme" action={<span className="dash-panel__tag">Live</span>}>
              {data.byProgram.length === 0 ? (
                <Empty label="No programme enrolment yet." />
              ) : (
                <div className="bursar-bars">
                  {data.byProgram.map((p) => (
                    <div className="bursar-bar" key={p.program}>
                      <span className="bursar-bar__label" title={p.program}>{p.program}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (p.count / maxProgram) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{p.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Students by Year">
              {data.byLevel.length === 0 ? (
                <Empty label="No year data yet." />
              ) : (
                <div className="bursar-bars">
                  {data.byLevel.map((p) => (
                    <div className="bursar-bar" key={p.level}>
                      <span className="bursar-bar__label">Year {p.level}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (p.count / maxLevel) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{p.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="bursar-split">
            <Panel title="Recently Enrolled">
              {data.recent.length === 0 ? (
                <Empty label="No students yet." />
              ) : (
                <div className="bursar-feed">
                  {data.recent.map((s) => (
                    <div className="bursar-feed__row" key={s.id}>
                      <span className="bursar-avatar">{initials(s.full_name)}</span>
                      <div className="bursar-feed__body">
                        <strong>{s.full_name || 'Unnamed student'}</strong>
                        <span>{text(s.program)} · {s.current_year ? `Year ${s.current_year}` : 'Year —'}</span>
                      </div>
                      <div className="bursar-feed__amount">
                        <StatusBadge status={s.status} />
                        <span>{s.student_number || '—'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Pending Admissions" action={<span className="dash-panel__tag">{data.pending.length} waiting</span>}>
              {data.pending.length === 0 ? (
                <Empty label="No pending admissions." />
              ) : (
                <div className="bursar-feed">
                  {data.pending.map((p) => (
                    <div className="bursar-feed__row" key={p.id}>
                      <span className="bursar-avatar bursar-avatar--red">{initials(`${p.first_name ?? ''} ${p.last_name ?? ''}`)}</span>
                      <div className="bursar-feed__body">
                        <strong>{[p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ') || 'Applicant'}</strong>
                        <span>{text(p.program)} · {text(p.intake_period)} {text(p.intake_year)}</span>
                      </div>
                      <div className="bursar-feed__amount">
                        <StatusBadge status={p.status} />
                        <span>{p.student_number || '—'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      )}
    </QueryState>
  );
}

/* ------------------------------------------------------------------ */
/* Students                                                           */
/* ------------------------------------------------------------------ */

const STUDENT_STATUSES = ['', 'Active', 'Inactive', 'Suspended', 'Archived'];
const GENDERS = ['', 'Male', 'Female'];

function StudentsView() {
  const [search, setSearch] = useState('');
  const [program, setProgram] = useState('');
  const [status, setStatus] = useState('');
  const [gender, setGender] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search, program, status, gender]);

  const query = useQuery({
    queryKey: ['registrar', 'students', { search, program, status, gender, page }],
    queryFn: ({ signal }) => registrarApi.getStudents({ q: search, program, status, gender, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, number, index or email" />
        </div>
        <select className="bursar-select" value={program} onChange={(e) => setProgram(e.target.value)}>
          <option value="">All programmes</option>
          {data?.programs.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="bursar-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STUDENT_STATUSES.map((s) => <option key={s || 'all'} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <select className="bursar-select" value={gender} onChange={(e) => setGender(e.target.value)}>
          {GENDERS.map((g) => <option key={g || 'all'} value={g}>{g || 'All genders'}</option>)}
        </select>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Students" value={data.summary.total.toLocaleString()} tone="navy" />
          <StatCard label="Active" value={data.summary.active.toLocaleString()} tone="green" />
          <StatCard label="Programmes" value={String(data.programs.length)} tone="blue" />
          <StatCard label="Matching" value={data.page.total.toLocaleString()} tone="gold" />
        </div>
      )}

      <Panel title="Student Register" action={<span className="dash-panel__tag">{data?.page.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No students match your filters." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Number</th>
                        <th>Programme</th>
                        <th>Year</th>
                        <th>Gender</th>
                        <th>Status</th>
                        <th aria-label="actions" />
                      </tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((s) => (
                        <tr key={s.id}>
                          <td className="dash-table__primary">
                            {s.full_name || 'Unnamed student'}
                            {s.index_number ? <span className="bursar-sub">{s.index_number}</span> : null}
                          </td>
                          <td>{text(s.student_number)}</td>
                          <td>{text(s.program)}</td>
                          <td>{s.current_year ? `Year ${s.current_year}` : text(s.level)}</td>
                          <td>{text(s.gender)}</td>
                          <td><StatusBadge status={s.status} /></td>
                          <td>
                            <button type="button" className="bursar-link" onClick={() => setSelectedId(s.id)}>View</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={data.page.page} total={data.page.total} perPage={data.page.perPage} onPage={setPage} />
            </>
          )}
        </QueryState>
      </Panel>

      {selectedId !== null && <StudentDrawer studentId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function StudentDrawer({ studentId, onClose }: { studentId: number; onClose: () => void }) {
  const query = useQuery({
    queryKey: ['registrar', 'student', studentId],
    queryFn: ({ signal }) => registrarApi.getStudent(studentId, signal),
  });
  const [editing, setEditing] = useState(false);
  const data = query.data;

  return (
    <div className="bursar-drawer registrar-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <div className="bursar-form__head">
          <h3><GraduationCap size={16} /> {data?.student.full_name || 'Student record'}</h3>
          <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              <div className="registrar-pill-row">
                <StatusBadge status={data.student.status} />
                <StatusBadge status={data.student.registration_status} />
                <span className="registrar-mini">{text(data.student.program)}</span>
              </div>

              <div className="registrar-profile-grid">
                <Field label="Student no." value={text(data.student.student_number)} />
                <Field label="Index no." value={text(data.student.index_number)} />
                <Field label="Gender" value={text(data.student.gender)} />
                <Field label="Year" value={data.student.current_year ? `Year ${data.student.current_year}` : text(data.student.level)} />
                <Field label="Phone" value={text(data.student.phone || data.student.mobile_number)} />
                <Field label="Email" value={text(data.student.email)} />
                <Field label="District" value={text(data.student.district)} />
                <Field label="Guardian" value={text(data.student.guardian_name)} />
              </div>

              {editing ? (
                <EditStudentForm
                  student={data.student}
                  onClose={() => setEditing(false)}
                  onSaved={() => {
                    setEditing(false);
                    query.refetch();
                  }}
                />
              ) : (
                <div className="bursar-toolbar">
                  <span className="registrar-mini">Editable: contact, programme, year, status and guardian details.</span>
                  <button type="button" className="dash-btn" onClick={() => setEditing(true)}>
                    <Pencil size={15} /> Edit record
                  </button>
                </div>
              )}

              <div className="registrar-section">
                <h3>Academic profile</h3>
                {data.profile ? (
                  <div className="registrar-profile-grid">
                    <Field label="Academic year" value={text(data.profile.academic_year)} />
                    <Field label="Semester" value={text(data.profile.semester)} />
                    <Field label="GPA" value={text(data.profile.gpa)} />
                    <Field label="CGPA" value={text(data.profile.cumulative_gpa)} />
                    <Field label="Credits" value={text(data.profile.total_credits)} />
                    <Field label="Standing" value={text(data.profile.academic_standing)} />
                  </div>
                ) : (
                  <Empty label="No academic profile on record." />
                )}
              </div>

              <div className="registrar-section">
                <h3>Academic records</h3>
                {data.records.length === 0 ? (
                  <Empty label="No academic records yet." />
                ) : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr><th>Course</th><th>Year</th><th>Semester</th><th>Marks</th><th>Grade</th></tr>
                      </thead>
                      <tbody>
                        {data.records.map((r) => (
                          <tr key={r.id}>
                            <td className="dash-table__primary">{text(r.subject || r.course_code)}</td>
                            <td>{text(r.academic_year)}</td>
                            <td>{text(r.semester)}</td>
                            <td>{text(r.marks)}</td>
                            <td><StatusBadge status={r.grade} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="registrar-section">
                <h3>Course registrations</h3>
                {data.registrations.length === 0 ? (
                  <Empty label="No course registrations yet." />
                ) : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr><th>Code</th><th>Course</th><th>Year</th><th>Semester</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {data.registrations.map((r) => (
                          <tr key={r.id}>
                            <td className="dash-table__primary">{text(r.course_code)}</td>
                            <td>{text(r.course_name)}</td>
                            <td>{text(r.academic_year)}</td>
                            <td>{text(r.semester)}</td>
                            <td><StatusBadge status={r.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bursar-split">
                <div className="registrar-section">
                  <h3>Attendance</h3>
                  {data.attendance.length === 0 ? (
                    <Empty label="No attendance records." />
                  ) : (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead><tr><th>Year</th><th>Semester</th><th>Rate</th></tr></thead>
                        <tbody>
                          {data.attendance.map((a) => (
                            <tr key={a.id}>
                              <td className="dash-table__primary">{text(a.academic_year)}</td>
                              <td>{text(a.semester)}</td>
                              <td><RateBar value={Number(a.attendance_rate ?? 0)} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="registrar-section">
                  <h3>Fees</h3>
                  {data.finance ? (
                    <div className="registrar-profile-grid">
                      <Field label="Billed" value={money(data.finance.total_fees)} />
                      <Field label="Paid" value={money(data.finance.total_paid)} />
                      <Field label="Balance" value={money(data.finance.balance)} />
                      <Field label="Status" value={<StatusBadge status={data.finance.fee_status} />} />
                    </div>
                  ) : (
                    <Empty label="No financial profile." />
                  )}
                </div>
              </div>

              <div className="bursar-split">
                <div className="registrar-section">
                  <h3>Medical</h3>
                  {data.medical ? (
                    <div className="registrar-profile-grid">
                      <Field label="Blood group" value={text(data.medical.blood_group)} />
                      <Field label="Conditions" value={text(data.medical.medical_conditions)} />
                      <Field label="Allergies" value={text(data.medical.allergies)} />
                      <Field label="Insurance" value={text(data.medical.insurance_provider)} />
                    </div>
                  ) : (
                    <Empty label="No medical profile." />
                  )}
                </div>

                <div className="registrar-section">
                  <h3>Library</h3>
                  {data.library ? (
                    <div className="registrar-profile-grid">
                      <Field label="Card" value={text(data.library.library_card_number)} />
                      <Field label="Borrowed" value={text(data.library.currently_borrowed)} />
                      <Field label="Overdue" value={text(data.library.overdue_books)} />
                      <Field label="Fines" value={money(data.library.fines_amount)} />
                    </div>
                  ) : (
                    <Empty label="No library profile." />
                  )}
                </div>
              </div>

              <div className="registrar-section">
                <h3>Discipline</h3>
                {data.discipline.length === 0 ? (
                  <Empty label="No discipline cases." />
                ) : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Incident</th><th>Date</th><th>Severity</th><th>Status</th></tr></thead>
                      <tbody>
                        {data.discipline.map((c) => (
                          <tr key={c.id}>
                            <td className="dash-table__primary">{text(c.incident_type || c.case_type)}</td>
                            <td>{formatDate(c.incident_date)}</td>
                            <td><StatusBadge status={c.severity} /></td>
                            <td><StatusBadge status={c.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </QueryState>
      </div>
    </div>
  );
}

function EditStudentForm({ student, onClose, onSaved }: { student: StudentRecord; onClose: () => void; onSaved: () => void }) {
  const [email, setEmail] = useState(student.email ?? '');
  const [phone, setPhone] = useState(student.phone ?? '');
  const [guardianName, setGuardianName] = useState(student.guardian_name ?? '');
  const [guardianPhone, setGuardianPhone] = useState(student.guardian_phone ?? '');
  const [status, setStatus] = useState(student.status ?? 'Active');
  const [program, setProgram] = useState(student.program ?? '');
  const [currentYear, setCurrentYear] = useState(student.current_year ?? '');
  const [currentSemester, setCurrentSemester] = useState(student.current_semester ?? '');
  const [registrationStatus, setRegistrationStatus] = useState(student.registration_status ?? '');
  const [address, setAddress] = useState(student.address ?? '');
  const [district, setDistrict] = useState(student.district ?? '');

  const mutation = useMutation({
    mutationFn: () =>
      registrarApi.updateStudent({
        id: student.id,
        email,
        phone,
        guardian_name: guardianName,
        guardian_phone: guardianPhone,
        status,
        program,
        current_year: currentYear,
        current_semester: currentSemester,
        registration_status: registrationStatus,
        address,
        district,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <form
      className="bursar-form"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><Pencil size={16} /> Edit student record</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <label>Programme<input value={program} onChange={(e) => setProgram(e.target.value)} /></label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['Active', 'Inactive', 'Suspended', 'Archived'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Current year<input value={currentYear} onChange={(e) => setCurrentYear(e.target.value)} placeholder="e.g. 2" /></label>
        <label>Current semester<input value={currentSemester} onChange={(e) => setCurrentSemester(e.target.value)} placeholder="e.g. Semester 1" /></label>
        <label>Registration status<input value={registrationStatus} onChange={(e) => setRegistrationStatus(e.target.value)} /></label>
        <label>District<input value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
        <label>Guardian name<input value={guardianName} onChange={(e) => setGuardianName(e.target.value)} /></label>
        <label>Guardian phone<input value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} /></label>
        <label className="bursar-form__wide">Address<input value={address} onChange={(e) => setAddress(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Admissions                                                         */
/* ------------------------------------------------------------------ */

function AdmissionsView() {
  const query = useQuery({ queryKey: ['registrar', 'admissions'], queryFn: ({ signal }) => registrarApi.getAdmissions(signal) });
  const data = query.data;

  return (
    <div className="bursar-stack">
      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Pending" value={String(data.summary.pending)} tone="navy" />
          <StatCard label="Open" value={String(data.summary.open)} tone="gold" />
          <StatCard label="Approved" value={String(data.summary.approved)} tone="green" />
          <StatCard label="Rejected" value={String(data.summary.rejected)} tone="red" />
          <StatCard label="Applicants" value={String(data.summary.applicants)} tone="blue" />
        </div>
      )}

      <Panel title="Pending Admissions" action={<span className="dash-panel__tag">{data?.summary.pending ?? 0} applicants</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            data.pending.length === 0 ? (
              <Empty label="No pending admissions." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Applicant</th><th>Number</th><th>Programme</th><th>Intake</th><th>Phone</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.pending.map((p) => (
                      <tr key={p.id}>
                        <td className="dash-table__primary">{[p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ') || 'Applicant'}</td>
                        <td>{text(p.student_number)}</td>
                        <td>{text(p.program)}</td>
                        <td>{`${text(p.intake_period)} ${text(p.intake_year)}`.trim()}</td>
                        <td>{text(p.phone)}</td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </QueryState>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Programmes                                                         */
/* ------------------------------------------------------------------ */

function ProgramsView() {
  const query = useQuery({ queryKey: ['registrar', 'programs'], queryFn: ({ signal }) => registrarApi.getPrograms(signal) });
  const data = query.data;
  const types = data ? Object.keys(data.byType).sort() : [];

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Programmes" value={String(data.summary.programs)} tone="navy" />
            <StatCard label="Programme Types" value={String(data.summary.types)} tone="blue" />
          </div>
          {types.length === 0 ? (
            <Panel title="Programmes"><Empty label="No programmes configured." /></Panel>
          ) : (
            types.map((type) => (
              <Panel key={type} title={type} action={<span className="dash-panel__tag">{data.byType[type].length}</span>}>
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Code</th><th>Programme</th><th>Department</th><th>Duration</th><th>Fee</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {data.byType[type].map((p) => (
                        <tr key={p.id}>
                          <td className="dash-table__primary">{text(p.program_code)}</td>
                          <td>{text(p.program_name)}</td>
                          <td>{text(p.department)}</td>
                          <td>{p.duration_years ? `${p.duration_years} yrs` : '—'}</td>
                          <td>{money(p.total_fee)}</td>
                          <td><StatusBadge status={p.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            ))
          )}
        </div>
      )}
    </QueryState>
  );
}

/* ------------------------------------------------------------------ */
/* Courses                                                            */
/* ------------------------------------------------------------------ */

function CoursesView() {
  const [search, setSearch] = useState('');
  const [program, setProgram] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search, program]);

  const query = useQuery({
    queryKey: ['registrar', 'courses', { search, program, page }],
    queryFn: ({ signal }) => registrarApi.getCourses({ q: search, program, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search course code or title" />
        </div>
        <select className="bursar-select" value={program} onChange={(e) => setProgram(e.target.value)}>
          <option value="">All programmes</option>
          {data?.programs.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <Panel title="Course Catalogue" action={<span className="dash-panel__tag">{data?.page.total ?? 0} courses</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No courses match your filters." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Code</th><th>Course</th><th>Programme</th><th>Level</th><th>Semester</th><th>Credits</th></tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((c: import('@/types/registrar').CourseRow) => (
                        <tr key={c.id}>
                          <td className="dash-table__primary">{text(c.course_code)}</td>
                          <td>{text(c.course_name)}</td>
                          <td>{text(c.program)}</td>
                          <td>{text(c.level)}</td>
                          <td>{text(c.semester)}</td>
                          <td>{text(c.credit_hours)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={data.page.page} total={data.page.total} perPage={data.page.perPage} onPage={setPage} />
            </>
          )}
        </QueryState>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Results                                                            */
/* ------------------------------------------------------------------ */

function ResultsView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const query = useQuery({
    queryKey: ['registrar', 'results', { search, page }],
    queryFn: ({ signal }) => registrarApi.getResults({ q: search, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student, exam or grade" />
        </div>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Results" value={data.summary.results.toLocaleString()} tone="navy" />
          <StatCard label="Average Mark" value={`${data.summary.avgMark.toFixed(1)}%`} tone={data.summary.avgMark >= 50 ? 'green' : 'red'} />
        </div>
      )}

      <Panel title="Examination Results" action={<span className="dash-panel__tag">{data?.page.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No results match your search." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Student</th><th>Exam</th><th>Type</th><th>Marks</th><th>Grade</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((r) => (
                        <tr key={r.id}>
                          <td className="dash-table__primary">
                            {r.student_name || 'Unassigned'}
                            {r.student_number ? <span className="bursar-sub">{r.student_number}</span> : null}
                          </td>
                          <td>{text(r.exam_name)}</td>
                          <td>{text(r.exam_type)}</td>
                          <td>{text(r.marks_obtained)}</td>
                          <td><StatusBadge status={r.grade} /></td>
                          <td>{formatDate(r.exam_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={data.page.page} total={data.page.total} perPage={data.page.perPage} onPage={setPage} />
            </>
          )}
        </QueryState>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Attendance                                                         */
/* ------------------------------------------------------------------ */

function AttendanceView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const query = useQuery({
    queryKey: ['registrar', 'attendance', { search, page }],
    queryFn: ({ signal }) => registrarApi.getAttendance({ q: search, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or programme" />
        </div>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Average Rate" value={`${data.summary.avgRate}%`} tone={data.summary.avgRate >= 75 ? 'green' : 'red'} />
          <StatCard label="Below 75%" value={data.summary.below75.toLocaleString()} tone="red" />
          <StatCard label="Days Present" value={data.summary.present.toLocaleString()} tone="green" />
          <StatCard label="Days Absent" value={data.summary.absent.toLocaleString()} tone="gold" />
        </div>
      )}

      <Panel title="Attendance Profiles" action={<span className="dash-panel__tag">{data?.page.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No attendance records match your search." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Student</th><th>Programme</th><th>Year</th><th>Present</th><th>Absent</th><th>Rate</th></tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((a) => (
                        <tr key={a.id}>
                          <td className="dash-table__primary">
                            {a.student_name || 'Unknown'}
                            {a.student_number ? <span className="bursar-sub">{a.student_number}</span> : null}
                          </td>
                          <td>{text(a.program)}</td>
                          <td>{text(a.academic_year)}</td>
                          <td>{text(a.days_present)}</td>
                          <td>{text(a.days_absent)}</td>
                          <td><RateBar value={Number(a.attendance_rate ?? 0)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={data.page.page} total={data.page.total} perPage={data.page.perPage} onPage={setPage} />
            </>
          )}
        </QueryState>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Discipline                                                         */
/* ------------------------------------------------------------------ */

function DisciplineView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['registrar', 'discipline'], queryFn: ({ signal }) => registrarApi.getDiscipline(signal) });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="bursar-muted">Student conduct and disciplinary cases</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> Record case
        </button>
      </div>

      {showForm && (
        <RecordDisciplineForm
          onClose={() => setShowForm(false)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ['registrar'] })}
        />
      )}

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Total Cases" value={String(data.summary.cases)} tone="navy" />
          <StatCard label="Open Cases" value={String(data.summary.open)} tone={data.summary.open > 0 ? 'red' : 'green'} />
        </div>
      )}

      <Panel title="Discipline Register" action={<span className="dash-panel__tag">{data?.summary.cases ?? 0} cases</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            data.cases.length === 0 ? (
              <Empty label="No discipline cases recorded." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Student</th><th>Incident</th><th>Date</th><th>Severity</th><th>Action</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.cases.map((c) => (
                      <tr key={c.id}>
                        <td className="dash-table__primary">
                          {c.student_name || 'Unassigned'}
                          {c.student_number ? <span className="bursar-sub">{c.student_number}</span> : null}
                        </td>
                        <td>{text(c.incident_type || c.case_type)}</td>
                        <td>{formatDate(c.incident_date)}</td>
                        <td><StatusBadge status={c.severity} /></td>
                        <td>{text(c.action_taken)}</td>
                        <td><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </QueryState>
      </Panel>
    </div>
  );
}

function RecordDisciplineForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [studentId, setStudentId] = useState('');
  const [incidentType, setIncidentType] = useState('');
  const [caseType, setCaseType] = useState('Disciplinary');
  const [severity, setSeverity] = useState('Minor');
  const [description, setDescription] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [status, setStatus] = useState('Open');

  const mutation = useMutation({
    mutationFn: () =>
      registrarApi.recordDiscipline({
        student_id: Number(studentId),
        incident_type: incidentType,
        case_type: caseType,
        description,
        severity,
        action_taken: actionTaken,
        incident_date: incidentDate || undefined,
        status,
      }),
    onSuccess: () => {
      onSaved();
      onClose();
    },
  });

  return (
    <form
      className="bursar-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (Number(studentId) > 0 && incidentType.trim() && description.trim()) mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><Gavel size={16} /> Record discipline case</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Student ID<input type="number" min="1" value={studentId} onChange={(e) => setStudentId(e.target.value)} required /></label>
        <label>Incident type<input value={incidentType} onChange={(e) => setIncidentType(e.target.value)} placeholder="e.g. Late attendance" required /></label>
        <label>Case type<input value={caseType} onChange={(e) => setCaseType(e.target.value)} /></label>
        <label>Severity
          <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
            {['Minor', 'Moderate', 'Major', 'Critical'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Incident date<input type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} /></label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['Open', 'Under Review', 'Resolved', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="bursar-form__wide">Description<input value={description} onChange={(e) => setDescription(e.target.value)} required /></label>
        <label className="bursar-form__wide">Action taken<input value={actionTaken} onChange={(e) => setActionTaken(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Record case'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar                                                           */
/* ------------------------------------------------------------------ */

function CalendarView() {
  const query = useQuery({ queryKey: ['registrar', 'calendar'], queryFn: ({ signal }) => registrarApi.getCalendar(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Intakes" value={String(data.summary.intakes)} tone="navy" />
            <StatCard label="Semesters" value={String(data.summary.semesters)} tone="blue" />
            <StatCard label="Calendar Entries" value={String(data.calendar.length)} tone="green" />
          </div>

          <Panel title="Intakes" action={<span className="dash-panel__tag">{data.intakes.length}</span>}>
            {data.intakes.length === 0 ? (
              <Empty label="No intakes configured." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Intake</th><th>Month</th><th>Year</th><th>Applications Open</th><th>Deadline</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.intakes.map((i) => (
                      <tr key={i.id}>
                        <td className="dash-table__primary">{text(i.intake_name)}</td>
                        <td>{text(i.intake_month)}</td>
                        <td>{text(i.intake_year)}</td>
                        <td>{formatDate(i.application_start)}</td>
                        <td>{formatDate(i.application_deadline)}</td>
                        <td><StatusBadge status={i.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Semesters" action={<span className="dash-panel__tag">{data.semesters.length}</span>}>
            {data.semesters.length === 0 ? (
              <Empty label="No semesters configured." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Academic Year</th><th>Semester</th><th>Start</th><th>End</th><th>Current</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.semesters.map((s) => (
                      <tr key={s.id}>
                        <td className="dash-table__primary">{text(s.academic_year)}</td>
                        <td>{text(s.semester_name)}</td>
                        <td>{formatDate(s.start_date)}</td>
                        <td>{formatDate(s.end_date)}</td>
                        <td>{Number(s.is_current) ? 'Yes' : 'No'}</td>
                        <td><StatusBadge status={s.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Academic Calendar" action={<span className="dash-panel__tag">{data.calendar.length}</span>}>
            {data.calendar.length === 0 ? (
              <Empty label="No academic calendar configured." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Academic Year</th><th>Start</th><th>End</th><th>Current</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.calendar.map((c) => (
                      <tr key={c.id}>
                        <td className="dash-table__primary">{text(c.academic_year)}</td>
                        <td>{formatDate(c.start_date)}</td>
                        <td>{formatDate(c.end_date)}</td>
                        <td>{Number(c.is_current) ? 'Yes' : 'No'}</td>
                        <td><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      )}
    </QueryState>
  );
}

/* ------------------------------------------------------------------ */
/* Settings                                                           */
/* ------------------------------------------------------------------ */

function SettingsView() {
  const query = useQuery({ queryKey: ['registrar', 'settings'], queryFn: ({ signal }) => registrarApi.getSettings(signal) });
  const data = query.data;
  const groups = data ? Object.keys(data.groups).sort() : [];

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Settings" value={String(data.summary.settings)} tone="navy" />
            <StatCard label="Groups" value={String(data.summary.groups)} tone="blue" />
          </div>
          {groups.length === 0 ? (
            <Panel title="Registrar Settings"><Empty label="No settings configured." /></Panel>
          ) : (
            groups.map((group) => (
              <Panel key={group} title={group} action={<span className="dash-panel__tag">{data.groups[group].length}</span>}>
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Key</th><th>Value</th><th>Description</th><th>Updated</th></tr></thead>
                    <tbody>
                      {data.groups[group].map((s: import('@/types/registrar').SettingRow) => (
                        <tr key={s.id}>
                          <td className="dash-table__primary">{s.setting_key}</td>
                          <td>{text(s.setting_value)}</td>
                          <td>{text(s.description)}</td>
                          <td>{formatDate(s.updated_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            ))
          )}
        </div>
      )}
    </QueryState>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                              */
/* ------------------------------------------------------------------ */

const NAV: { key: RegistrarSection; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'students', label: 'Students', icon: Users },
  { key: 'admissions', label: 'Admissions', icon: UserPlus },
  { key: 'programs', label: 'Programmes', icon: GraduationCap },
  { key: 'courses', label: 'Courses', icon: BookOpen },
  { key: 'results', label: 'Results', icon: ClipboardList },
  { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { key: 'discipline', label: 'Discipline', icon: Gavel },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays },
  { key: 'settings', label: 'Settings', icon: SettingsIcon },
];

function ActiveView({ section }: { section: RegistrarSection }) {
  switch (section) {
    case 'students': return <StudentsView />;
    case 'admissions': return <AdmissionsView />;
    case 'programs': return <ProgramsView />;
    case 'courses': return <CoursesView />;
    case 'results': return <ResultsView />;
    case 'attendance': return <AttendanceView />;
    case 'discipline': return <DisciplineView />;
    case 'calendar': return <CalendarView />;
    case 'settings': return <SettingsView />;
    default: return <OverviewView />;
  }
}

export default function RegistrarWorkspace({
  module,
  groupTitle,
}: {
  module: DashboardModule;
  groupTitle: string;
}) {
  const [section, setSection] = useState<RegistrarSection>(() => sectionForModule(module));

  useEffect(() => {
    setSection(sectionForModule({ title: module.title, key: module.key }));
  }, [module.title, module.key]);

  return (
    <div className="registrar">
      <div className="dash-module-page__head">
        <div>
          <Link to="/dashboard" className="dash-back">
            <ChevronLeft size={16} /> Dashboard
          </Link>
          <p className="dash-module-page__group">{groupTitle}</p>
          <h1>Registrar &amp; Academic Records</h1>
        </div>
        {module.href && (
          <a className="dash-btn dash-btn--glass" href={phpUrl(module.href)} target="_blank" rel="noopener noreferrer">
            Open legacy module <ExternalLink size={15} />
          </a>
        )}
      </div>

      <nav className="bursar-nav" aria-label="Registrar sections">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={`bursar-tab${section === key ? ' is-active' : ''}`}
            onClick={() => setSection(key)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="bursar-content">
        <ActiveView section={section} />
      </div>
    </div>
  );
}
