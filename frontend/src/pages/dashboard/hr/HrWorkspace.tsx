import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { hrApi } from '@/services/api/hr';
import { phpUrl } from '@/utils/media';
import type { DashboardModule } from '@/types/dashboard';
import type { LeaveRequestFull, LeaveType, StaffDetailStaff, StaffRow } from '@/types/hr';

/* ------------------------------------------------------------------ */
/* Module detection + section mapping                                 */
/* ------------------------------------------------------------------ */

export type HrSection =
  | 'overview'
  | 'staff'
  | 'departments'
  | 'payroll'
  | 'leave'
  | 'attendance'
  | 'performance'
  | 'recruitment'
  | 'training';

const HR_ROUTE_HINTS = [
  'human-resources.php',
  'hr-dashboard.php',
  'hr-manager.php',
  'hr-users.php',
  'director-hr.php',
  'staff-management.php',
  'staff-directory.php',
  'staff_profile_management.php',
  'staff-records.php',
  'staff-attendance.php',
  'leave-management.php',
  'leave-requests.php',
  'recruitment.php',
  'staff-recruitment.php',
  'training-cpd.php',
  'training.php',
  'staff-training.php',
  'performance-appraisal.php',
  'performance-review.php',
  'staff-appraisal.php',
  'payroll-management.php',
  'departments.php',
  'onboarding.php',
  'resignations.php',
  'professional-licenses.php',
  'clinical-placement.php',
  'duty-rosters.php',
  'staff-disciplinary.php',
];

export function isHrModule(module: Pick<DashboardModule, 'route' | 'href'>): boolean {
  const route = `${module.route || module.href || ''}`.toLowerCase();
  if (!route) return false;
  // Do not capture the finance office payroll dashboard.
  if (route.includes('school-bursar.php') || route.includes('director-finance.php')) return false;
  // HR "Salary View/Payslips" points to ../payroll.php; treat as HR workspace.
  if (route.includes('../payroll.php')) return true;
  return HR_ROUTE_HINTS.some((hint) => route.includes(hint));
}

export function sectionForModule(module: Pick<DashboardModule, 'title' | 'key'>): HrSection {
  const t = `${module.title} ${module.key}`.toLowerCase();
  if (/(payroll|salary|salaries|allowance|deduction|payslip)/.test(t)) return 'payroll';
  if (/(leave|time off|absence)/.test(t)) return 'leave';
  if (/(attendance|present|absent|late|clock)/.test(t)) return 'attendance';
  if (/(recruit|vacanc|applicant|job|hire)/.test(t)) return 'recruitment';
  if (/(train|workshop|professional development|capacity)/.test(t)) return 'training';
  if (/(performance|appraisal|indicator|kpi|review)/.test(t)) return 'performance';
  if (/(department|unit|division|office)/.test(t)) return 'departments';
  if (/(staff|employee|personnel|hr|human resource)/.test(t)) return 'staff';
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

const text = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
};

const bool = (value: unknown): boolean =>
  !(value === false || value === 0 || value === '0' || value === '' || value === null || value === undefined);

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (/(inactive|rejected|absent|suspended|failed|overdue|retired|terminated|closed)/.test(s)) return 'red';
  if (/(active|approved|present|paid|completed|passed|resolved|open)/.test(s)) return 'green';
  if (/(pending|draft|late|on leave|review|partial|warning)/.test(s)) return 'gold';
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
  const label = status && String(status).trim() ? String(status) : 'Unknown';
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

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TargetBar({ actual, target }: { actual: number | null; target: number }) {
  const a = actual ?? 0;
  const pct = target > 0 ? Math.max(0, Math.min(100, (a / target) * 100)) : 0;
  return (
    <div className="registrar-rate">
      <div className="bursar-bar__track">
        <span className="bursar-bar__fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="registrar-rate__value">{actual === null ? '—' : `${Math.round(a)}/${Math.round(target)}`}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                           */
/* ------------------------------------------------------------------ */

function OverviewView() {
  const query = useQuery({ queryKey: ['hr', 'overview'], queryFn: ({ signal }) => hrApi.getOverview(signal) });
  const data = query.data;
  const maxDept = data ? Math.max(1, ...data.byDepartment.map((d) => d.count)) : 1;
  const maxRole = data ? Math.max(1, ...data.byRole.map((r) => r.count)) : 1;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats">
            <StatCard label="Total Staff" value={data.summary.total.toLocaleString()} hint={`${data.summary.active} active`} tone="navy" />
            <StatCard label="Payroll" value={String(data.summary.payrollEmployees)} hint={money(data.summary.payrollBasic) + ' basic'} tone="blue" />
            <StatCard label="Pending Leave" value={String(data.summary.pendingLeave)} hint={`${data.summary.leaveTypes} leave types`} tone={data.summary.pendingLeave > 0 ? 'gold' : 'green'} />
            <StatCard label="Open Vacancies" value={String(data.summary.vacancies)} hint={`${data.summary.applications} applications`} tone="gold" />
          </div>

          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Teaching" value={String(data.summary.teaching)} tone="green" />
            <StatCard label="Non-teaching" value={String(data.summary.nonTeaching)} tone="blue" />
            <StatCard label="Allowances" value={money(data.summary.allowances)} tone="gold" />
            <StatCard label="Deductions" value={money(data.summary.deductions)} tone="red" />
          </div>

          <div className="bursar-split">
            <Panel title="Staff by Department" action={<span className="dash-panel__tag">Live</span>}>
              {data.byDepartment.length === 0 ? (
                <Empty label="No staff records." />
              ) : (
                <div className="bursar-bars">
                  {data.byDepartment.map((d) => (
                    <div className="bursar-bar" key={d.department}>
                      <span className="bursar-bar__label" title={d.department}>{d.department}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (d.count / maxDept) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{d.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Staff by Role">
              {data.byRole.length === 0 ? (
                <Empty label="No role data." />
              ) : (
                <div className="bursar-bars">
                  {data.byRole.slice(0, 10).map((r) => (
                    <div className="bursar-bar" key={r.role_name}>
                      <span className="bursar-bar__label" title={r.role_name}>{r.role_name}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (r.count / maxRole) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{r.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="bursar-split">
            <Panel title="Latest Payroll Run">
              {data.latestRun ? (
                <div className="registrar-profile-grid">
                  <Field label="Period" value={text(data.latestRun.period)} />
                  <Field label="Gross" value={money(data.latestRun.total_gross)} />
                  <Field label="Net" value={money(data.latestRun.total_net)} />
                  <Field label="Status" value={<StatusBadge status={data.latestRun.status} />} />
                </div>
              ) : (
                <Empty label="No payroll runs yet." />
              )}
            </Panel>

            <Panel title="Latest Attendance">
              {data.attendance ? (
                <div className="registrar-profile-grid">
                  <Field label="Date" value={formatDate(data.attendance.date)} />
                  <Field label="Present" value={String(data.attendance.present)} />
                  <Field label="Late" value={String(data.attendance.late)} />
                  <Field label="Absent" value={String(data.attendance.absent)} />
                  <Field label="On leave" value={String(data.attendance.on_leave)} />
                </div>
              ) : (
                <Empty label="No attendance recorded." />
              )}
            </Panel>
          </div>

          <Panel title="Performance Indicators" action={<span className="dash-panel__tag">{data.indicators.length} tracked</span>}>
            {data.indicators.length === 0 ? (
              <Empty label="No indicators defined." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Indicator</th><th>Category</th><th>Progress</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.indicators.map((i) => (
                      <tr key={i.id}>
                        <td className="dash-table__primary">{i.indicator_name}</td>
                        <td>{text(i.indicator_category)}</td>
                        <td><TargetBar actual={i.actual_value} target={i.target_value} /></td>
                        <td><StatusBadge status={i.status} /></td>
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
/* Staff                                                              */
/* ------------------------------------------------------------------ */

const STAFF_STATUSES = ['', 'Active', 'Inactive', 'Suspended', 'Retired'];
const STAFF_CATEGORIES = ['', 'teaching', 'non-teaching'];

function StaffView() {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => { setPage(1); }, [search, department, status, category]);

  const query = useQuery({
    queryKey: ['hr', 'staff', { search, department, status, category, page }],
    queryFn: ({ signal }) => hrApi.getStaff({ q: search, department, status, category, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, staff id, email or position" />
        </div>
        <select className="bursar-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option>
          {data?.departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="bursar-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STAFF_STATUSES.map((s) => <option key={s || 'all'} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <select className="bursar-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {STAFF_CATEGORIES.map((c) => <option key={c || 'all'} value={c}>{c ? c.replace('-', ' ') : 'All categories'}</option>)}
        </select>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Matching" value={data.total.toLocaleString()} tone="navy" />
          <StatCard label="On page" value={String(data.items.length)} tone="blue" />
          <StatCard label="Departments" value={String(data.departments.length)} tone="green" />
          <StatCard label="Pages" value={String(data.pages)} tone="gold" />
        </div>
      )}

      <Panel title="Staff Directory" action={<span className="dash-panel__tag">{data?.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.items.length === 0 ? (
                <Empty label="No staff match your filters." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Staff</th><th>Position</th><th>Department</th><th>Role</th><th>Status</th><th aria-label="actions" /></tr>
                    </thead>
                    <tbody>
                      {data.items.map((s: StaffRow) => (
                        <tr key={s.id}>
                          <td className="dash-table__primary">
                            {s.full_name}
                            <span className="bursar-sub">{s.staff_id}</span>
                          </td>
                          <td>{text(s.position)}</td>
                          <td>{text(s.department)}</td>
                          <td>{text(s.role_name)}</td>
                          <td><StatusBadge status={s.status} /></td>
                          <td><button type="button" className="bursar-link" onClick={() => setSelectedId(s.id)}>View</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={data.page} total={data.total} perPage={data.perPage} onPage={setPage} />
            </>
          )}
        </QueryState>
      </Panel>

      {selectedId !== null && <StaffDrawer staffId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function StaffDrawer({ staffId, onClose }: { staffId: number; onClose: () => void }) {
  const query = useQuery({
    queryKey: ['hr', 'staff_detail', staffId],
    queryFn: ({ signal }) => hrApi.getStaffDetail(staffId, signal),
  });
  const [editing, setEditing] = useState(false);
  const data = query.data;

  return (
    <div className="bursar-drawer hr-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <div className="bursar-form__head">
          <h3><Users size={16} /> {data?.staff.full_name || 'Staff record'}</h3>
          <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              <div className="registrar-pill-row">
                <StatusBadge status={data.staff.status} />
                <span className="registrar-mini">{text(data.staff.position)}</span>
                <span className="registrar-mini">{text(data.staff.department)}</span>
              </div>

              <div className="registrar-profile-grid">
                <Field label="Staff ID" value={text(data.staff.staff_id)} />
                <Field label="Role" value={text(data.staff.role_name)} />
                <Field label="Email" value={text(data.staff.email)} />
                <Field label="Phone" value={text(data.staff.phone)} />
                <Field label="Gender" value={text(data.staff.gender)} />
                <Field label="Hire date" value={formatDate(data.staff.hire_date)} />
                <Field label="Qualification" value={text(data.staff.highest_qualification)} />
                <Field label="Experience" value={data.staff.year_of_experience ? `${data.staff.year_of_experience} yrs` : '—'} />
              </div>

              {editing ? (
                <EditStaffForm staff={data.staff} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); query.refetch(); }} />
              ) : (
                <div className="bursar-toolbar">
                  <span className="registrar-mini">Editable: contact, role details, status and qualifications.</span>
                  <button type="button" className="dash-btn" onClick={() => setEditing(true)}><Pencil size={15} /> Edit staff</button>
                </div>
              )}

              <div className="registrar-section">
                <h3>Payroll</h3>
                {data.payroll ? (
                  <div className="registrar-profile-grid">
                    <Field label="Basic" value={money(data.payroll.basic_salary)} />
                    <Field label="Housing" value={money(data.payroll.housing_allowance)} />
                    <Field label="Transport" value={money(data.payroll.transport_allowance)} />
                    <Field label="Bank" value={text(data.payroll.bank_name)} />
                    <Field label="Type" value={text(data.payroll.salary_type)} />
                    <Field label="Status" value={<StatusBadge status={data.payroll.status} />} />
                  </div>
                ) : (
                  <Empty label="Not enrolled on payroll." />
                )}
              </div>

              <div className="bursar-split">
                <div className="registrar-section">
                  <h3>Allowances</h3>
                  {data.allowances.length === 0 ? <Empty label="No allowances." /> : (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead><tr><th>Type</th><th>Amount</th><th>Month</th></tr></thead>
                        <tbody>
                          {data.allowances.map((a) => (
                            <tr key={a.id}><td className="dash-table__primary">{text(a.allowance_type)}</td><td>{money(a.amount)}</td><td>{text(a.month)}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div className="registrar-section">
                  <h3>Deductions</h3>
                  {data.deductions.length === 0 ? <Empty label="No deductions." /> : (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead><tr><th>Type</th><th>Amount</th><th>Month</th></tr></thead>
                        <tbody>
                          {data.deductions.map((d) => (
                            <tr key={d.id}><td className="dash-table__primary">{text(d.deduction_type)}</td><td>{money(d.amount)}</td><td>{text(d.month)}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="registrar-section">
                <h3>Leave balances</h3>
                {data.leave.length === 0 ? <Empty label="No leave balances." /> : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Leave type</th><th>Year</th><th>Total</th><th>Used</th><th>Remaining</th></tr></thead>
                      <tbody>
                        {data.leave.map((l) => (
                          <tr key={l.id}>
                            <td className="dash-table__primary">{text(l.leave_type)}</td>
                            <td>{text(l.year)}</td>
                            <td>{text(l.total_days)}</td>
                            <td>{text(l.used_days)}</td>
                            <td>{text(l.remaining_days)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="registrar-section">
                <h3>Recent attendance</h3>
                {data.attendance.length === 0 ? <Empty label="No attendance records." /> : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Date</th><th>Status</th><th>In</th><th>Out</th></tr></thead>
                      <tbody>
                        {data.attendance.map((a) => (
                          <tr key={a.id}><td className="dash-table__primary">{formatDate(a.date)}</td><td><StatusBadge status={a.status} /></td><td>{text(a.time_in)}</td><td>{text(a.time_out)}</td></tr>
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

function EditStaffForm({ staff, onClose, onSaved }: { staff: StaffDetailStaff; onClose: () => void; onSaved: () => void }) {
  const [fullName, setFullName] = useState(staff.full_name ?? '');
  const [email, setEmail] = useState(staff.email ?? '');
  const [phone, setPhone] = useState(staff.phone ?? '');
  const [position, setPosition] = useState(staff.position ?? '');
  const [department, setDepartment] = useState(staff.department ?? '');
  const [status, setStatus] = useState(staff.status ?? 'Active');
  const [category, setCategory] = useState(staff.staff_category ?? 'non-teaching');
  const [gender, setGender] = useState(staff.gender ?? '');
  const [hireDate, setHireDate] = useState(staff.hire_date ?? '');
  const [qualification, setQualification] = useState(staff.highest_qualification ?? '');
  const [experience, setExperience] = useState(String(staff.year_of_experience ?? ''));

  const mutation = useMutation({
    mutationFn: () =>
      hrApi.updateStaff({
        id: staff.id,
        full_name: fullName,
        email,
        phone,
        position,
        department,
        status,
        staff_category: category,
        gender,
        hire_date: hireDate,
        highest_qualification: qualification,
        year_of_experience: Number(experience) || 0,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
      <div className="bursar-form__head">
        <h3><Pencil size={16} /> Edit staff record</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Full name<input value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <label>Position<input value={position} onChange={(e) => setPosition(e.target.value)} /></label>
        <label>Department<input value={department} onChange={(e) => setDepartment(e.target.value)} /></label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['Active', 'Inactive', 'Suspended', 'Retired'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {['teaching', 'non-teaching'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>Gender
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">—</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </label>
        <label>Hire date<input type="date" value={hireDate ?? ''} onChange={(e) => setHireDate(e.target.value)} /></label>
        <label>Highest qualification<input value={qualification} onChange={(e) => setQualification(e.target.value)} /></label>
        <label>Years of experience<input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save changes'}</button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Departments                                                        */
/* ------------------------------------------------------------------ */

function DepartmentsView() {
  const query = useQuery({ queryKey: ['hr', 'departments'], queryFn: ({ signal }) => hrApi.getDepartments(signal) });
  const data = query.data;
  const maxDept = data ? Math.max(1, ...data.byDepartment.map((d) => d.count)) : 1;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Departments" value={String(data.departments.length)} tone="navy" />
            <StatCard label="Staff Units" value={String(data.staffDepartments.length)} tone="blue" />
            <StatCard label="With Staff" value={String(data.departments.filter((d) => d.staff_count > 0).length)} tone="green" />
            <StatCard label="Inactive" value={String(data.departments.filter((d) => String(d.status).toLowerCase() !== 'active').length)} tone="red" />
          </div>

          <Panel title="Departments">
            {data.departments.length === 0 ? <Empty label="No departments." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Department</th><th>Code</th><th>Staff</th><th>Active</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.departments.map((d) => (
                      <tr key={d.id}>
                        <td className="dash-table__primary">{d.name}</td>
                        <td>{text(d.code)}</td>
                        <td>{d.staff_count}</td>
                        <td>{d.active_count}</td>
                        <td><StatusBadge status={d.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Staff Distribution">
            {data.byDepartment.length === 0 ? <Empty label="No staff distribution." /> : (
              <div className="bursar-bars">
                {data.byDepartment.map((d) => (
                  <div className="bursar-bar" key={d.department}>
                    <span className="bursar-bar__label" title={d.department}>{d.department}</span>
                    <div className="bursar-bar__track">
                      <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (d.count / maxDept) * 100)}%` }} />
                    </div>
                    <span className="bursar-bar__value">{d.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}
    </QueryState>
  );
}

/* ------------------------------------------------------------------ */
/* Payroll                                                            */
/* ------------------------------------------------------------------ */

function PayrollView() {
  const query = useQuery({ queryKey: ['hr', 'payroll'], queryFn: ({ signal }) => hrApi.getPayroll(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats">
            <StatCard label="Employees" value={String(data.summary.employees)} tone="navy" />
            <StatCard label="Basic Payroll" value={money(data.summary.basic)} tone="blue" />
            <StatCard label="Allowances" value={money(data.summary.allowances)} tone="green" />
            <StatCard label="Deductions" value={money(data.summary.deductions)} tone="red" />
          </div>

          <Panel title="Payroll Employees" action={<span className="dash-panel__tag">{data.employees.length} on payroll</span>}>
            {data.employees.length === 0 ? <Empty label="No payroll employees." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Staff</th><th>Department</th><th>Basic</th><th>Gross</th><th>Bank</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.employees.map((e) => (
                      <tr key={e.id}>
                        <td className="dash-table__primary">{e.staff_name}<span className="bursar-sub">{text(e.position)}</span></td>
                        <td>{text(e.department)}</td>
                        <td>{money(e.basic_salary)}</td>
                        <td>{money(e.gross)}</td>
                        <td>{text(e.bank_name)}</td>
                        <td><StatusBadge status={e.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="bursar-split">
            <Panel title="Allowance Types">
              {data.allowanceTypes.length === 0 ? <Empty label="No allowance types." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Code</th><th>Name</th><th>Taxable</th></tr></thead>
                    <tbody>
                      {data.allowanceTypes.map((a) => (
                        <tr key={a.id}><td className="dash-table__primary">{a.allowance_code}</td><td>{a.allowance_name}</td><td>{bool(a.is_taxable) ? 'Yes' : 'No'}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
            <Panel title="Deduction Types">
              {data.deductionTypes.length === 0 ? <Empty label="No deduction types." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Code</th><th>Name</th><th>Category</th></tr></thead>
                    <tbody>
                      {data.deductionTypes.map((d) => (
                        <tr key={d.id}><td className="dash-table__primary">{d.deduction_code}</td><td>{d.deduction_name}</td><td>{text(d.category)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>

          <Panel title="Recent Payroll Runs">
            {data.runs.length === 0 ? <Empty label="No payroll runs." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Period</th><th>Gross</th><th>Net</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.runs.map((r) => (
                      <tr key={r.id}><td className="dash-table__primary">{text(r.period)}</td><td>{money(r.total_gross)}</td><td>{money(r.total_net)}</td><td><StatusBadge status={r.status} /></td></tr>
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
/* Leave                                                              */
/* ------------------------------------------------------------------ */

function LeaveView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['hr', 'leave'], queryFn: ({ signal }) => hrApi.getLeave(signal) });
  const data = query.data;

  const review = useMutation({
    mutationFn: (payload: { id: number; status: string }) => hrApi.reviewLeave(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'leave'] });
      queryClient.invalidateQueries({ queryKey: ['hr', 'overview'] });
    },
  });

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="registrar-mini">{data ? `${data.summary.pending} pending · ${data.types.length} leave types` : 'Loading leave data…'}</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Plus size={15} /> Request leave</button>
      </div>

      <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
        {data && (
          <>
            <div className="bursar-stats bursar-stats--compact">
              <StatCard label="Leave Balances" value={data.summary.balances.toLocaleString()} tone="navy" />
              <StatCard label="Remaining Days" value={String(Math.round(data.summary.remaining))} tone="green" />
              <StatCard label="Pending Requests" value={String(data.summary.pending)} tone={data.summary.pending > 0 ? 'gold' : 'green'} />
              <StatCard label="Leave Types" value={String(data.types.length)} tone="blue" />
            </div>

            <Panel title="Leave Requests" action={<span className="dash-panel__tag">{data.requests.length} records</span>}>
              {data.requests.length === 0 ? <Empty label="No leave requests yet." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Staff</th><th>Type</th><th>Dates</th><th>Status</th><th aria-label="actions" /></tr></thead>
                    <tbody>
                      {data.requests.map((r: LeaveRequestFull) => (
                        <tr key={r.id}>
                          <td className="dash-table__primary">{r.staff_name}</td>
                          <td>{r.leave_type}</td>
                          <td>{formatDate(r.start_date)} – {formatDate(r.end_date)}</td>
                          <td><StatusBadge status={r.status} /></td>
                          <td>
                            {String(r.status).toLowerCase() === 'pending' && (
                              <div className="bursar-pager__buttons">
                                <button type="button" className="bursar-link" onClick={() => review.mutate({ id: r.id, status: 'approved' })}><Check size={14} /> Approve</button>
                                <button type="button" className="bursar-link" onClick={() => review.mutate({ id: r.id, status: 'rejected' })}><X size={14} /> Reject</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel title="Leave Types">
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Type</th><th>Days / year</th><th>Paid</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.types.map((t: LeaveType) => (
                      <tr key={t.id}>
                        <td className="dash-table__primary">{t.type_name}</td>
                        <td>{text(t.days_per_year)}</td>
                        <td>{bool(t.is_paid) ? 'Yes' : 'No'}</td>
                        <td><StatusBadge status={bool(t.is_active) ? 'Active' : 'Inactive'} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
      </QueryState>

      {showForm && data && (
        <LeaveRequestForm types={data.types} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); query.refetch(); queryClient.invalidateQueries({ queryKey: ['hr', 'overview'] }); }} />
      )}
    </div>
  );
}

function LeaveRequestForm({ types, onClose, onSaved }: { types: LeaveType[]; onClose: () => void; onSaved: () => void }) {
  const staffQuery = useQuery({
    queryKey: ['hr', 'staff', 'options'],
    queryFn: ({ signal }) => hrApi.getStaff({ page: 1, per_page: 100 }, signal),
  });
  const [staffId, setStaffId] = useState('');
  const [typeId, setTypeId] = useState(String(types[0]?.id ?? ''));
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      hrApi.submitLeave({
        staff_id: Number(staffId),
        leave_type_id: Number(typeId),
        start_date: start,
        end_date: end,
        reason,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer hr-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><CalendarDays size={16} /> Request leave</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Staff
              <select value={staffId} onChange={(e) => setStaffId(e.target.value)} required>
                <option value="">Select staff…</option>
                {staffQuery.data?.items.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.staff_id})</option>)}
              </select>
            </label>
            <label className="bursar-form__wide">Leave type
              <select value={typeId} onChange={(e) => setTypeId(e.target.value)} required>
                {types.map((t) => <option key={t.id} value={t.id}>{t.type_name}</option>)}
              </select>
            </label>
            <label>Start date<input type="date" value={start} onChange={(e) => setStart(e.target.value)} required /></label>
            <label>End date<input type="date" value={end} onChange={(e) => setEnd(e.target.value)} required /></label>
            <label className="bursar-form__wide">Reason<textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} /></label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not submit.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Submitting…' : 'Submit request'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Attendance                                                         */
/* ------------------------------------------------------------------ */

function AttendanceView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['hr', 'attendance'], queryFn: ({ signal }) => hrApi.getAttendance(signal) });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="registrar-mini">{data?.latestDate ? `Latest: ${formatDate(data.latestDate)}` : 'No attendance yet'}</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Plus size={15} /> Record attendance</button>
      </div>

      <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
        {data && (
          <>
            {data.summary && (
              <div className="bursar-stats bursar-stats--compact">
                <StatCard label="Total" value={String(data.summary.total)} tone="navy" />
                <StatCard label="Present" value={String(data.summary.present)} tone="green" />
                <StatCard label="Late" value={String(data.summary.late)} tone="gold" />
                <StatCard label="Absent" value={String(data.summary.absent)} tone="red" />
              </div>
            )}

            <Panel title="Attendance Register" action={<span className="dash-panel__tag">{data.rows.length} staff</span>}>
              {data.rows.length === 0 ? <Empty label="No attendance for the latest date." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Staff</th><th>Department</th><th>Status</th><th>In</th><th>Out</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {data.rows.map((a) => (
                        <tr key={a.id}>
                          <td className="dash-table__primary">{a.staff_name}</td>
                          <td>{text(a.department)}</td>
                          <td><StatusBadge status={a.status} /></td>
                          <td>{text(a.time_in)}</td>
                          <td>{text(a.time_out)}</td>
                          <td>{text(a.remarks)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </>
        )}
      </QueryState>

      {showForm && (
        <AttendanceForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); query.refetch(); queryClient.invalidateQueries({ queryKey: ['hr', 'overview'] }); }} />
      )}
    </div>
  );
}

function AttendanceForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const staffQuery = useQuery({
    queryKey: ['hr', 'staff', 'options'],
    queryFn: ({ signal }) => hrApi.getStaff({ page: 1, per_page: 100 }, signal),
  });
  const [staffId, setStaffId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('Present');
  const [remarks, setRemarks] = useState('');

  const mutation = useMutation({
    mutationFn: () => hrApi.recordAttendance({ staff_id: Number(staffId), date, status, remarks }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer hr-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><CalendarCheck size={16} /> Record attendance</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Staff
              <select value={staffId} onChange={(e) => setStaffId(e.target.value)} required>
                <option value="">Select staff…</option>
                {staffQuery.data?.items.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.staff_id})</option>)}
              </select>
            </label>
            <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label>Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {['Present', 'Late', 'Absent', 'On Leave'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="bursar-form__wide">Remarks<input value={remarks} onChange={(e) => setRemarks(e.target.value)} /></label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not record.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save attendance'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Performance                                                        */
/* ------------------------------------------------------------------ */

function PerformanceView() {
  const query = useQuery({ queryKey: ['hr', 'performance'], queryFn: ({ signal }) => hrApi.getPerformance(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <Panel title="Performance Indicators" action={<span className="dash-panel__tag">{data.indicators.length} tracked</span>}>
            {data.indicators.length === 0 ? <Empty label="No indicators." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Indicator</th><th>Category</th><th>Progress</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.indicators.map((i) => (
                      <tr key={i.id}>
                        <td className="dash-table__primary">{i.indicator_name}</td>
                        <td>{text(i.indicator_category)}</td>
                        <td><TargetBar actual={i.actual_value} target={i.target_value} /></td>
                        <td><StatusBadge status={i.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Staff Appraisals">
            {data.appraisals.length === 0 ? <Empty label="No appraisals recorded yet." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Staff</th><th>Period</th><th>Rating</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.appraisals.map((a) => (
                      <tr key={a.id}><td className="dash-table__primary">{a.staff_name}</td><td>{text(a.appraisal_period)}</td><td>{text(a.rating)}</td><td><StatusBadge status={a.status} /></td></tr>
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
/* Recruitment                                                        */
/* ------------------------------------------------------------------ */

function RecruitmentView() {
  const query = useQuery({ queryKey: ['hr', 'recruitment'], queryFn: ({ signal }) => hrApi.getRecruitment(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Vacancies" value={String(data.vacancies.length)} tone="navy" />
            <StatCard label="Applications" value={String(data.applications.length)} tone="blue" />
            <StatCard label="Open" value={String(data.vacancies.filter((v) => String(v.status).toLowerCase() === 'open').length)} tone="green" />
            <StatCard label="Shortlisted" value={String(data.applications.filter((a) => /shortlist/i.test(a.status)).length)} tone="gold" />
          </div>

          <Panel title="Vacancies">
            {data.vacancies.length === 0 ? <Empty label="No vacancies posted." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Title</th><th>Department</th><th>Salary</th><th>Closing</th><th>Applicants</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.vacancies.map((v) => (
                      <tr key={v.id}>
                        <td className="dash-table__primary">{v.title}</td>
                        <td>{text(v.department_name)}</td>
                        <td>{text(v.salary_range)}</td>
                        <td>{formatDate(v.closing_date)}</td>
                        <td>{v.applications}</td>
                        <td><StatusBadge status={v.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Applications">
            {data.applications.length === 0 ? <Empty label="No applications received." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Applicant</th><th>Vacancy</th><th>Contact</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.applications.map((a) => (
                      <tr key={a.id}>
                        <td className="dash-table__primary">{a.applicant_name}</td>
                        <td>{text(a.vacancy_title)}</td>
                        <td>{text(a.applicant_email || a.applicant_phone)}</td>
                        <td><StatusBadge status={a.status} /></td>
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
/* Training                                                           */
/* ------------------------------------------------------------------ */

function TrainingView() {
  const query = useQuery({ queryKey: ['hr', 'training'], queryFn: ({ signal }) => hrApi.getTraining(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Training Records" value={String(data.summary.records)} tone="navy" />
            <StatCard label="Total Cost" value={money(data.summary.totalCost)} tone="gold" />
            <StatCard label="Catalogue" value={String(data.catalogue.length)} tone="blue" />
            <StatCard label="Completed" value={String(data.trainings.filter((t) => /complete/i.test(t.status)).length)} tone="green" />
          </div>

          <Panel title="Staff Training Records">
            {data.trainings.length === 0 ? <Empty label="No training records yet." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Staff</th><th>Training</th><th>Provider</th><th>Period</th><th>Cost</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.trainings.map((t) => (
                      <tr key={t.id}>
                        <td className="dash-table__primary">{t.staff_name}</td>
                        <td>{t.training_name}</td>
                        <td>{text(t.provider)}</td>
                        <td>{formatDate(t.start_date)} – {formatDate(t.end_date)}</td>
                        <td>{money(t.cost)}</td>
                        <td><StatusBadge status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Training Catalogue">
            {data.catalogue.length === 0 ? <Empty label="No programmes in the catalogue." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Programme</th><th>Type</th><th>Provider</th><th>Dates</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.catalogue.map((c) => (
                      <tr key={c.id}>
                        <td className="dash-table__primary">{c.name}</td>
                        <td>{text(c.training_type)}</td>
                        <td>{text(c.provider)}</td>
                        <td>{formatDate(c.start_date)} – {formatDate(c.end_date)}</td>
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
/* Shell                                                              */
/* ------------------------------------------------------------------ */

const NAV: { key: HrSection; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'staff', label: 'Staff', icon: Users },
  { key: 'departments', label: 'Departments', icon: Building2 },
  { key: 'payroll', label: 'Payroll', icon: Wallet },
  { key: 'leave', label: 'Leave', icon: CalendarDays },
  { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { key: 'performance', label: 'Performance', icon: Gauge },
  { key: 'recruitment', label: 'Recruitment', icon: Briefcase },
  { key: 'training', label: 'Training', icon: GraduationCap },
];

function ActiveView({ section }: { section: HrSection }) {
  switch (section) {
    case 'staff': return <StaffView />;
    case 'departments': return <DepartmentsView />;
    case 'payroll': return <PayrollView />;
    case 'leave': return <LeaveView />;
    case 'attendance': return <AttendanceView />;
    case 'performance': return <PerformanceView />;
    case 'recruitment': return <RecruitmentView />;
    case 'training': return <TrainingView />;
    default: return <OverviewView />;
  }
}

export default function HrWorkspace({
  module,
  groupTitle,
}: {
  module: DashboardModule;
  groupTitle: string;
}) {
  const [section, setSection] = useState<HrSection>(() => sectionForModule(module));

  useEffect(() => {
    setSection(sectionForModule({ title: module.title, key: module.key }));
  }, [module.title, module.key]);

  return (
    <div className="hr">
      <div className="dash-module-page__head">
        <div>
          <Link to="/dashboard" className="dash-back">
            <ChevronLeft size={16} /> Dashboard
          </Link>
          <p className="dash-module-page__group">{groupTitle}</p>
          <h1>Human Resources &amp; Staff</h1>
        </div>
        {module.href && (
          <a className="dash-btn dash-btn--glass" href={phpUrl(module.href)} target="_blank" rel="noopener noreferrer">
            Open legacy module <ExternalLink size={15} />
          </a>
        )}
      </div>

      <nav className="bursar-nav" aria-label="HR sections">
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
