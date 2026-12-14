import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { examsApi } from '@/services/api/exams';
import { phpUrl } from '@/utils/media';
import type { DashboardModule } from '@/types/dashboard';
import type { ExamRow, GradeScaleRow } from '@/types/exams';

/* ------------------------------------------------------------------ */
/* Module detection + section mapping                                 */
/* ------------------------------------------------------------------ */

export type ExamsSection = 'overview' | 'exams' | 'results' | 'grades' | 'schedules' | 'publications';

const EXAMS_ROUTE_HINTS = [
  'examinations.php',
  'examination.php',
  'exam-management.php',
  'exams-results.php',
  'exam-results.php',
  'exam-results-management.php',
  'exam-schedule.php',
  'exam-schedules.php',
  'exam-timetable.php',
  'manage-exams.php',
  'results-management.php',
  'result-publication.php',
  'publish-results.php',
  'grade-management.php',
  'grade-scales.php',
  'marks-entry.php',
  'exams.php',
];

export function isExamsModule(module: Pick<DashboardModule, 'route' | 'href'>): boolean {
  const route = `${module.route || module.href || ''}`.toLowerCase();
  if (!route) return false;
  return EXAMS_ROUTE_HINTS.some((hint) => route.includes(hint));
}

export function sectionForModule(module: Pick<DashboardModule, 'title' | 'key'>): ExamsSection {
  const t = `${module.title} ${module.key}`.toLowerCase();
  if (/(result|mark|score)/.test(t)) return 'results';
  if (/(grade|grading|scale)/.test(t)) return 'grades';
  if (/(schedule|timetable|invigilat)/.test(t)) return 'schedules';
  if (/(publish|publication|release)/.test(t)) return 'publications';
  if (/(exam|examination|cat|final)/.test(t)) return 'exams';
  return 'overview';
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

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

function statusTone(status: string): string {
  const s = status.toLowerCase().trim();
  if (/^(completed|passed|pass|approved|published|active)$/.test(s)) return 'green';
  if (/^(scheduled|pending|draft)$/.test(s)) return 'gold';
  if (/^(cancelled|failed|fail|archived)$/.test(s)) return 'red';
  if (/^(a|a-|b\+|b)$/.test(s)) return 'green';
  if (/^(c\+|c|d\+|d)$/.test(s)) return 'gold';
  if (/^(f|e)$/.test(s)) return 'red';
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

/* ------------------------------------------------------------------ */
/* Overview                                                           */
/* ------------------------------------------------------------------ */

function OverviewView() {
  const query = useQuery({ queryKey: ['exams', 'overview'], queryFn: ({ signal }) => examsApi.getOverview(signal) });
  const data = query.data;
  const maxGrade = data ? Math.max(1, ...data.grades.map((g) => g.count)) : 1;
  const maxType = data ? Math.max(1, ...data.byType.map((t) => t.count)) : 1;
  const passRate = data && data.summary.results > 0
    ? Math.round((data.summary.passed / data.summary.results) * 100)
    : 0;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats">
            <StatCard label="Exams" value={String(data.summary.total)} hint={`${data.summary.completed} completed`} tone="navy" />
            <StatCard label="Results" value={data.summary.results.toLocaleString()} hint={`${data.summary.pending} pending`} tone="blue" />
            <StatCard label="Average Mark" value={`${data.summary.avgMark.toFixed(1)}%`} tone="gold" />
            <StatCard label="Pass Rate" value={`${passRate}%`} hint={`${data.summary.passed} passed`} tone={passRate >= 50 ? 'green' : 'red'} />
          </div>

          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Scheduled" value={String(data.summary.scheduled)} tone="gold" />
            <StatCard label="Grade Scales" value={String(data.summary.gradeScales)} tone="blue" />
            <StatCard label="Schedules" value={String(data.summary.schedules)} tone="navy" />
            <StatCard label="Publications" value={String(data.summary.publications)} tone="green" />
          </div>

          <div className="bursar-split">
            <Panel title="Grade Distribution" action={<span className="dash-panel__tag">Live</span>}>
              {data.grades.length === 0 ? <Empty label="No graded results." /> : (
                <div className="bursar-bars">
                  {data.grades.map((g) => (
                    <div className="bursar-bar" key={g.grade}>
                      <span className="bursar-bar__label">Grade {g.grade}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (g.count / maxGrade) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{g.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Exams by Type">
              {data.byType.length === 0 ? <Empty label="No exams." /> : (
                <div className="bursar-bars">
                  {data.byType.map((t) => (
                    <div className="bursar-bar" key={t.type}>
                      <span className="bursar-bar__label">{t.type}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (t.count / maxType) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{t.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <Panel title="Recent Exams" action={<span className="dash-panel__tag">{data.recent.length} latest</span>}>
            {data.recent.length === 0 ? <Empty label="No exams yet." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Exam</th><th>Type</th><th>Date</th><th>Term</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.recent.map((e) => (
                      <tr key={e.id}>
                        <td className="dash-table__primary">{e.name}</td>
                        <td>{text(e.type)}</td>
                        <td>{formatDate(e.date)}</td>
                        <td>{text(e.term)}</td>
                        <td><StatusBadge status={e.status} /></td>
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
/* Exams                                                              */
/* ------------------------------------------------------------------ */

const EXAM_STATUSES = ['', 'scheduled', 'completed', 'cancelled'];
const EXAM_TYPES = ['', 'CAT', 'Final', 'Mock', 'Assignment', 'Practical'];

function ExamsView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { setPage(1); }, [search, type, status, term, year]);

  const query = useQuery({
    queryKey: ['exams', 'exams', { search, type, status, term, year, page }],
    queryFn: ({ signal }) => examsApi.getExams({ q: search, type, status, term, year, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exam name" />
        </div>
        <select className="bursar-select" value={type} onChange={(e) => setType(e.target.value)}>
          {EXAM_TYPES.map((t) => <option key={t || 'all'} value={t}>{t || 'All types'}</option>)}
        </select>
        <select className="bursar-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {EXAM_STATUSES.map((s) => <option key={s || 'all'} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <select className="bursar-select" value={term} onChange={(e) => setTerm(e.target.value)}>
          <option value="">All terms</option>
          {data?.filters.terms.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="bursar-select" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All years</option>
          {data?.filters.years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Plus size={15} /> New exam</button>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Matching" value={data.total.toLocaleString()} tone="navy" />
          <StatCard label="On page" value={String(data.items.length)} tone="blue" />
          <StatCard label="Types" value={String(data.filters.types.length)} tone="green" />
          <StatCard label="Pages" value={String(data.pages)} tone="gold" />
        </div>
      )}

      <Panel title="Examinations" action={<span className="dash-panel__tag">{data?.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.items.length === 0 ? <Empty label="No exams match your filters." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Exam</th><th>Type</th><th>Date</th><th>Duration</th><th>Marks</th><th>Status</th><th aria-label="actions" /></tr></thead>
                    <tbody>
                      {data.items.map((e: ExamRow) => (
                        <tr key={e.id}>
                          <td className="dash-table__primary">{e.name}<span className="bursar-sub">{text(e.term)} · {text(e.academic_year)}</span></td>
                          <td>{text(e.type)}</td>
                          <td>{formatDate(e.date)}</td>
                          <td>{e.duration ? `${e.duration} min` : '—'}</td>
                          <td>{text(e.total_marks)}{e.passing_marks ? ` / pass ${e.passing_marks}` : ''}</td>
                          <td><StatusBadge status={e.status} /></td>
                          <td><button type="button" className="bursar-link" onClick={() => setSelectedId(e.id)}>View</button></td>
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

      {selectedId !== null && <ExamDrawer examId={selectedId} onClose={() => setSelectedId(null)} />}
      {showForm && (
        <CreateExamForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            query.refetch();
            queryClient.invalidateQueries({ queryKey: ['exams', 'overview'] });
          }}
        />
      )}
    </div>
  );
}

function ExamDrawer({ examId, onClose }: { examId: number; onClose: () => void }) {
  const query = useQuery({
    queryKey: ['exams', 'exam_detail', examId],
    queryFn: ({ signal }) => examsApi.getExamDetail(examId, signal),
  });
  const data = query.data;

  return (
    <div className="bursar-drawer exams-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <div className="bursar-form__head">
          <h3><ClipboardList size={16} /> {data?.exam.name || 'Exam record'}</h3>
          <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              <div className="registrar-pill-row">
                <StatusBadge status={data.exam.status} />
                <span className="registrar-mini">{text(data.exam.type)}</span>
                <span className="registrar-mini">{text(data.exam.term)} · {text(data.exam.academic_year)}</span>
              </div>

              <div className="registrar-profile-grid">
                <Field label="Date" value={formatDate(data.exam.date)} />
                <Field label="Duration" value={data.exam.duration ? `${data.exam.duration} min` : '—'} />
                <Field label="Total marks" value={text(data.exam.total_marks)} />
                <Field label="Passing marks" value={text(data.exam.passing_marks)} />
                <Field label="Results" value={String(data.summary.total)} />
                <Field label="Average" value={`${data.summary.avgMark.toFixed(1)}%`} />
                <Field label="Passed" value={String(data.summary.passed)} />
                <Field label="Failed" value={String(data.summary.failed)} />
              </div>

              <div className="registrar-section">
                <h3>Results</h3>
                {data.results.length === 0 ? <Empty label="No results recorded for this exam." /> : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Student</th><th>Marks</th><th>Grade</th><th>Remarks</th></tr></thead>
                      <tbody>
                        {data.results.map((r) => (
                          <tr key={r.id}>
                            <td className="dash-table__primary">{r.student_id > 0 ? `#${r.student_id}` : 'Unassigned'}</td>
                            <td>{text(r.marks_obtained)}</td>
                            <td><StatusBadge status={r.grade} /></td>
                            <td>{text(r.remarks)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="registrar-section">
                <h3>Schedules</h3>
                {data.schedules.length === 0 ? <Empty label="No schedule set for this exam." /> : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Date</th><th>Start</th><th>End</th><th>Room</th></tr></thead>
                      <tbody>
                        {data.schedules.map((s) => (
                          <tr key={s.id}><td className="dash-table__primary">{formatDate(s.date)}</td><td>{text(s.start_time)}</td><td>{text(s.end_time)}</td><td>{text(s.room)}</td></tr>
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

function CreateExamForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('CAT');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');
  const [passingMarks, setPassingMarks] = useState('50');
  const [term, setTerm] = useState('Term 1');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [status, setStatus] = useState('scheduled');

  const mutation = useMutation({
    mutationFn: () =>
      examsApi.createExam({
        name,
        type,
        date,
        duration: Number(duration) || 0,
        total_marks: Number(totalMarks) || 0,
        passing_marks: Number(passingMarks) || 0,
        term,
        academic_year: year,
        status,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer exams-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><Plus size={16} /> New exam</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Exam name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <label>Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {['CAT', 'Final', 'Mock', 'Assignment', 'Practical'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Duration (min)<input type="number" min="0" value={duration} onChange={(e) => setDuration(e.target.value)} /></label>
            <label>Total marks<input type="number" min="1" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} required /></label>
            <label>Passing marks<input type="number" min="0" value={passingMarks} onChange={(e) => setPassingMarks(e.target.value)} /></label>
            <label>Term<input value={term} onChange={(e) => setTerm(e.target.value)} /></label>
            <label>Academic year<input value={year} onChange={(e) => setYear(e.target.value)} /></label>
            <label>Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {['scheduled', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not create exam.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Create exam'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Results                                                            */
/* ------------------------------------------------------------------ */

function ResultsView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('');
  const [examId, setExamId] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { setPage(1); }, [search, grade, examId]);

  const query = useQuery({
    queryKey: ['exams', 'results', { search, grade, examId, page }],
    queryFn: ({ signal }) => examsApi.getResults({
      q: search,
      grade,
      exam_id: examId ? Number(examId) : undefined,
      page,
      per_page: 15,
    }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exam or student id" />
        </div>
        <select className="bursar-select" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grades</option>
          {data?.filters.grades.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="bursar-select" value={examId} onChange={(e) => setExamId(e.target.value)}>
          <option value="">All exams</option>
          {data?.filters.exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Plus size={15} /> Enter result</button>
      </div>

      <Panel title="Results" action={<span className="dash-panel__tag">{data?.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.items.length === 0 ? <Empty label="No results match your filters." /> : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Exam</th><th>Student</th><th>Marks</th><th>Grade</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {data.items.map((r) => (
                        <tr key={r.id}>
                          <td className="dash-table__primary">{text(r.exam_name)}<span className="bursar-sub">{text(r.term)} · {text(r.academic_year)}</span></td>
                          <td>{r.student_id > 0 ? `#${r.student_id}` : 'Unassigned'}</td>
                          <td>{text(r.marks_obtained)}</td>
                          <td><StatusBadge status={r.grade} /></td>
                          <td>{text(r.remarks)}</td>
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

      {showForm && data && (
        <EnterResultForm
          exams={data.filters.exams}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            query.refetch();
            queryClient.invalidateQueries({ queryKey: ['exams', 'overview'] });
          }}
        />
      )}
    </div>
  );
}

function EnterResultForm({
  exams,
  onClose,
  onSaved,
}: {
  exams: { id: number; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [examId, setExamId] = useState(String(exams[0]?.id ?? ''));
  const [studentId, setStudentId] = useState('0');
  const [marks, setMarks] = useState('');
  const [grade, setGrade] = useState('');
  const [remarks, setRemarks] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      examsApi.enterResult({
        exam_id: Number(examId),
        student_id: Number(studentId) || 0,
        marks_obtained: Number(marks) || 0,
        grade,
        remarks,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer exams-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><BarChart3 size={16} /> Enter result</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Exam
              <select value={examId} onChange={(e) => setExamId(e.target.value)} required>
                <option value="">Select exam…</option>
                {exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
            <label>Student ID<input type="number" min="0" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="0 = unassigned" /></label>
            <label>Marks obtained<input type="number" min="0" step="0.01" value={marks} onChange={(e) => setMarks(e.target.value)} required /></label>
            <label>Grade (optional)<input value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="Auto if blank" /></label>
            <label className="bursar-form__wide">Remarks<input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Auto Pass/Fail if blank" /></label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save result.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save result'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Grades                                                             */
/* ------------------------------------------------------------------ */

function GradesView() {
  const query = useQuery({ queryKey: ['exams', 'grades'], queryFn: ({ signal }) => examsApi.getGrades(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Grade Scales" value={String(data.scales.length)} tone="navy" />
            <StatCard label="Highest Point" value={text(data.scales[0]?.grade_point)} tone="green" />
            <StatCard label="Pass Grades" value={String(data.scales.filter((s: GradeScaleRow) => s.min_percentage >= 50).length)} tone="blue" />
            <StatCard label="Active" value={String(data.scales.filter((s: GradeScaleRow) => String(s.status).toLowerCase() === 'active').length)} tone="gold" />
          </div>

          <Panel title="Grade Scale">
            {data.scales.length === 0 ? <Empty label="No grade scales defined." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Grade</th><th>Point</th><th>Min %</th><th>Max %</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.scales.map((s) => (
                      <tr key={s.id}>
                        <td className="dash-table__primary">Grade {s.grade_letter}</td>
                        <td>{s.grade_point.toFixed(2)}</td>
                        <td>{s.min_percentage}%</td>
                        <td>{s.max_percentage}%</td>
                        <td><StatusBadge status={s.status} /></td>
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
/* Schedules                                                          */
/* ------------------------------------------------------------------ */

function SchedulesView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['exams', 'schedules'], queryFn: ({ signal }) => examsApi.getSchedules(signal) });
  const examQuery = useQuery({
    queryKey: ['exams', 'exams', 'options'],
    queryFn: ({ signal }) => examsApi.getExams({ page: 1, per_page: 100 }, signal),
  });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="registrar-mini">{data ? `${data.items.length} scheduled sittings` : 'Loading schedules…'}</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Plus size={15} /> Schedule exam</button>
      </div>

      <Panel title="Exam Schedules" action={<span className="dash-panel__tag">{data?.items.length ?? 0} sittings</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            data.items.length === 0 ? <Empty label="No exam sittings scheduled yet." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Exam</th><th>Date</th><th>Start</th><th>End</th><th>Room</th></tr></thead>
                  <tbody>
                    {data.items.map((s) => (
                      <tr key={s.id}>
                        <td className="dash-table__primary">{text(s.exam_name)}<span className="bursar-sub">{text(s.exam_type)}</span></td>
                        <td>{formatDate(s.date)}</td>
                        <td>{text(s.start_time)}</td>
                        <td>{text(s.end_time)}</td>
                        <td>{text(s.room)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </QueryState>
      </Panel>

      {showForm && examQuery.data && (
        <ScheduleForm
          exams={examQuery.data.items.map((e) => ({ id: e.id, name: e.name }))}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            query.refetch();
            queryClient.invalidateQueries({ queryKey: ['exams', 'overview'] });
          }}
        />
      )}
    </div>
  );
}

function ScheduleForm({
  exams,
  onClose,
  onSaved,
}: {
  exams: { id: number; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [examId, setExamId] = useState(String(exams[0]?.id ?? ''));
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [room, setRoom] = useState('');
  const [invigilator, setInvigilator] = useState('0');

  const mutation = useMutation({
    mutationFn: () =>
      examsApi.scheduleExam({
        exam_id: Number(examId),
        date,
        start_time: start,
        end_time: end,
        room,
        invigilator_id: Number(invigilator) || 0,
      }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer exams-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><CalendarDays size={16} /> Schedule exam</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Exam
              <select value={examId} onChange={(e) => setExamId(e.target.value)} required>
                <option value="">Select exam…</option>
                {exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
            <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label>Invigilator ID<input type="number" min="0" value={invigilator} onChange={(e) => setInvigilator(e.target.value)} /></label>
            <label>Start time<input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label>End time<input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
            <label className="bursar-form__wide">Room<input value={room} onChange={(e) => setRoom(e.target.value)} /></label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not schedule.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save schedule'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Publications                                                       */
/* ------------------------------------------------------------------ */

function PublicationsView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['exams', 'publications'], queryFn: ({ signal }) => examsApi.getPublications(signal) });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="registrar-mini">{data ? `${data.items.length} publications` : 'Loading publications…'}</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm(true)}><Send size={15} /> Publish results</button>
      </div>

      <Panel title="Result Publications" action={<span className="dash-panel__tag">{data?.items.length ?? 0} released</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            data.items.length === 0 ? <Empty label="No results published yet." /> : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Academic year</th><th>Semester</th><th>Published</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.items.map((p) => (
                      <tr key={p.id}>
                        <td className="dash-table__primary">{p.academic_year}</td>
                        <td>{text(p.semester)}</td>
                        <td>{formatDate(p.published_at)}</td>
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

      {showForm && (
        <PublishForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            query.refetch();
            queryClient.invalidateQueries({ queryKey: ['exams', 'overview'] });
          }}
        />
      )}
    </div>
  );
}

function PublishForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [status, setStatus] = useState('published');

  const mutation = useMutation({
    mutationFn: () => examsApi.publishResults({ academic_year: year, semester, status }),
    onSuccess: () => onSaved(),
  });

  return (
    <div className="bursar-drawer exams-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <form className="bursar-form" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <div className="bursar-form__head">
            <h3><Send size={16} /> Publish results</h3>
            <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="bursar-form__grid">
            <label className="bursar-form__wide">Academic year<input value={year} onChange={(e) => setYear(e.target.value)} placeholder="e.g. 2024/2025" required /></label>
            <label>Semester<input value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="e.g. Semester 1" /></label>
            <label>Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {['draft', 'published', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not publish.'}</p>}
          <div className="bursar-form__actions">
            <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending}>{mutation.isPending ? 'Publishing…' : 'Publish'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                              */
/* ------------------------------------------------------------------ */

const NAV: { key: ExamsSection; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'exams', label: 'Exams', icon: ClipboardList },
  { key: 'results', label: 'Results', icon: BarChart3 },
  { key: 'grades', label: 'Grade Scales', icon: Award },
  { key: 'schedules', label: 'Schedules', icon: CalendarDays },
  { key: 'publications', label: 'Publications', icon: Send },
];

function ActiveView({ section }: { section: ExamsSection }) {
  switch (section) {
    case 'exams': return <ExamsView />;
    case 'results': return <ResultsView />;
    case 'grades': return <GradesView />;
    case 'schedules': return <SchedulesView />;
    case 'publications': return <PublicationsView />;
    default: return <OverviewView />;
  }
}

export default function ExamsWorkspace({
  module,
  groupTitle,
}: {
  module: DashboardModule;
  groupTitle: string;
}) {
  const [section, setSection] = useState<ExamsSection>(() => sectionForModule(module));

  useEffect(() => {
    setSection(sectionForModule({ title: module.title, key: module.key }));
  }, [module.title, module.key]);

  return (
    <div className="exams">
      <div className="dash-module-page__head">
        <div>
          <Link to="/dashboard" className="dash-back">
            <ChevronLeft size={16} /> Dashboard
          </Link>
          <p className="dash-module-page__group">{groupTitle}</p>
          <h1>Examinations &amp; Results</h1>
        </div>
        {module.href && (
          <a className="dash-btn dash-btn--glass" href={phpUrl(module.href)} target="_blank" rel="noopener noreferrer">
            Open legacy module <ExternalLink size={15} />
          </a>
        )}
      </div>

      <nav className="bursar-nav" aria-label="Examinations sections">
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
