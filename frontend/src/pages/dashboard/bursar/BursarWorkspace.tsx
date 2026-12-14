import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  ExternalLink,
  FileText,
  Landmark,
  LayoutDashboard,
  Plus,
  Plug,
  ReceiptText,
  RefreshCw,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { bursarApi } from '@/services/api/bursar';
import { phpUrl } from '@/utils/media';
import type { DashboardModule } from '@/types/dashboard';
import type { BursarInvoice, DebtorList, InvoiceList, PaymentList } from '@/types/bursar';

/* ------------------------------------------------------------------ */
/* Module detection + section mapping                                 */
/* ------------------------------------------------------------------ */

export type BursarSection =
  | 'overview'
  | 'invoices'
  | 'payments'
  | 'collections'
  | 'debtors'
  | 'fees'
  | 'payroll'
  | 'accounts'
  | 'providers';

const FINANCE_ROUTE_HINTS = [
  'school-bursar.php',
  'director-finance.php',
  'payment-subscriptions.php',
  'penalty-configurations.php',
  '/payroll.php',
  'payroll.php',
];

export function isBursarModule(module: Pick<DashboardModule, 'route' | 'href'>): boolean {
  const route = `${module.route || module.href || ''}`.toLowerCase();
  if (!route) return false;
  // HR workspace exposes ../payroll.php as "Salary View/Payslips"; keep that in HR workspace.
  if (route.includes('../payroll.php')) return false;
  return FINANCE_ROUTE_HINTS.some((hint) => route.includes(hint));
}

export function sectionForModule(module: Pick<DashboardModule, 'title' | 'key'>): BursarSection {
  const t = `${module.title} ${module.key}`.toLowerCase();
  if (/(provider)/.test(t)) return 'providers';
  if (/(fee structure|fee-structure|fee structures)/.test(t)) return 'fees';
  if (/(payroll|payslip|salary|allowance|deduction)/.test(t)) return 'payroll';
  if (/(collection|daily)/.test(t)) return 'collections';
  if (/(debtor|outstanding|aging)/.test(t)) return 'debtors';
  if (/(ledger|account|cashbook|reconcil|chart of|tax|ura)/.test(t)) return 'accounts';
  if (/(payment verification|payment approval|record payment|receipt|refund|payment)/.test(t)) return 'payments';
  if (/(invoice|billing|statement|fee adjustment|late payment|penalt|clearance|financial)/.test(t)) return 'invoices';
  if (/(overview|analytic|dashboard|report|summary|budget|expenditure)/.test(t)) return 'overview';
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

const compact = (value: number): string => {
  if (!Number.isFinite(value)) return '0';
  if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(2) + 'B';
  if (value >= 1_000_000) return (value / 1_000_000).toFixed(2) + 'M';
  if (value >= 1_000) return (value / 1_000).toFixed(1) + 'K';
  return String(Math.round(value));
};

const formatDate = (value: string | null | undefined): string => {
  if (!value) return 'â€”';
  const d = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'â€”';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
};

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (/(paid|complete|verified|active|success|approved|cleared)/.test(s)) return 'green';
  if (/(partial|pending|sandbox|open|draft|review)/.test(s)) return 'gold';
  if (/(overdue|arrears|failed|rejected|inactive|unpaid)/.test(s)) return 'red';
  return 'navy';
}

/* ------------------------------------------------------------------ */
/* Small presentational components                                    */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  hint,
  tone = 'navy',
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: 'navy' | 'green' | 'gold' | 'red' | 'blue';
}) {
  return (
    <article className={`bursar-stat bursar-stat--${tone}`}>
      <span className="bursar-stat__value">{value}</span>
      <span className="bursar-stat__label">{label}</span>
      {hint && <span className="bursar-stat__hint">{hint}</span>}
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`bursar-badge bursar-badge--${statusTone(status)}`}>{status || 'â€”'}</span>;
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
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
        <h2>Could not load finance data</h2>
        <p>{error instanceof Error ? error.message : 'Please try again.'}</p>
        <button type="button" className="dash-btn" onClick={onRetry}>
          <RefreshCw size={15} /> Retry
        </button>
      </div>
    );
  }
  return <>{children}</>;
}

function Pager({
  page,
  total,
  perPage,
  onPage,
}: {
  page: number;
  total: number;
  perPage: number;
  onPage: (next: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  return (
    <div className="bursar-pager">
      <span>
        Page {page} of {pages} Â· {total.toLocaleString()} record{total === 1 ? '' : 's'}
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

/* ------------------------------------------------------------------ */
/* Overview                                                           */
/* ------------------------------------------------------------------ */

function OverviewView() {
  const query = useQuery({
    queryKey: ['bursar', 'overview'],
    queryFn: ({ signal }) => bursarApi.getOverview(signal),
  });

  const data = query.data;
  const maxMonthly = data ? Math.max(1, ...data.monthly.map((m) => m.total)) : 1;
  const methodTotal = data ? data.methods.reduce((sum, m) => sum + m.total, 0) || 1 : 1;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats">
            <StatCard label="Total Billed" value={money(data.summary.billed)} hint={`${data.summary.invoices} invoices`} tone="navy" />
            <StatCard label="Collected" value={money(data.summary.collected)} hint={`${data.summary.payments} payments`} tone="green" />
            <StatCard label="Outstanding" value={money(data.summary.outstanding)} hint={`${data.summary.debtors} with balances`} tone="red" />
            <StatCard label="Monthly Payroll" value={money(data.summary.payrollMonthly)} hint={`${data.summary.payrollEmployees} employees`} tone="gold" />
          </div>

          <div className="bursar-split">
            <Panel title="Collections by Month" action={<span className="dash-panel__tag">Live</span>}>
              {data.monthly.length === 0 ? (
                <Empty label="No payment history yet." />
              ) : (
                <div className="bursar-bars">
                  {data.monthly.map((m) => (
                    <div className="bursar-bar" key={m.month}>
                      <span className="bursar-bar__label">{m.month}</span>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (m.total / maxMonthly) * 100)}%` }} />
                      </div>
                      <span className="bursar-bar__value">{compact(m.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Payment Methods">
              {data.methods.length === 0 ? (
                <Empty label="No payment method data yet." />
              ) : (
                <ul className="bursar-methods">
                  {data.methods.map((m) => (
                    <li key={m.method}>
                      <div className="bursar-methods__head">
                        <span>{m.method}</span>
                        <strong>{money(m.total)}</strong>
                      </div>
                      <div className="bursar-bar__track">
                        <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (m.total / methodTotal) * 100)}%` }} />
                      </div>
                      <span className="bursar-methods__count">{m.count} transactions</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <div className="bursar-split">
            <Panel title="Recent Payments">
              {data.recent.length === 0 ? (
                <Empty label="No recent payments." />
              ) : (
                <div className="bursar-feed">
                  {data.recent.map((p) => (
                    <div className="bursar-feed__row" key={p.id}>
                      <span className="bursar-avatar">{initials(p.student_name || '')}</span>
                      <div className="bursar-feed__body">
                        <strong>{p.student_name || 'Unassigned'}</strong>
                        <span>{p.payment_method} Â· {p.payment_reference}</span>
                      </div>
                      <div className="bursar-feed__amount">
                        <strong>{money(p.amount_received)}</strong>
                        <span>{formatDate(p.payment_date)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Top Outstanding Invoices">
              {data.topDebtors.length === 0 ? (
                <Empty label="No outstanding balances." />
              ) : (
                <div className="bursar-feed">
                  {data.topDebtors.map((inv) => (
                    <div className="bursar-feed__row" key={inv.id}>
                      <span className="bursar-avatar bursar-avatar--red">{initials(inv.student_name || inv.invoice_number)}</span>
                      <div className="bursar-feed__body">
                        <strong>{inv.student_name || inv.invoice_number}</strong>
                        <span>{inv.fee_type} Â· due {formatDate(inv.due_date)}</span>
                      </div>
                      <div className="bursar-feed__amount">
                        <strong>{money(inv.balance)}</strong>
                        <StatusBadge status={inv.status} />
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
/* Invoices                                                           */
/* ------------------------------------------------------------------ */

const INVOICE_STATUSES = ['', 'Pending', 'Partially Paid', 'Paid', 'Overdue'];

function InvoicesView() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<BursarInvoice | null>(null);

  useEffect(() => {
    setPage(1);
  }, [status, search]);

  const query = useQuery({
    queryKey: ['bursar', 'invoices', { status, search, page }],
    queryFn: ({ signal }) => bursarApi.getInvoices({ status, q: search, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });

  const data = query.data as InvoiceList | undefined;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice, fee type or student" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bursar-select">
          {INVOICE_STATUSES.map((s) => (
            <option key={s || 'all'} value={s}>{s || 'All statuses'}</option>
          ))}
        </select>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> New invoice
        </button>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Invoices" value={data.summary.invoices.toLocaleString()} tone="navy" />
          <StatCard label="Billed" value={money(data.summary.billed)} tone="blue" />
          <StatCard label="Collected" value={money(data.summary.collected)} tone="green" />
          <StatCard label="Outstanding" value={money(data.summary.outstanding)} tone="red" />
        </div>
      )}

      {showForm && <NewInvoiceForm onClose={() => setShowForm(false)} onSaved={() => queryClient.invalidateQueries({ queryKey: ['bursar'] })} />}

      <Panel title="Student Invoices" action={<span className="dash-panel__tag">{data?.page.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No invoices match your filters." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Student</th>
                        <th>Type</th>
                        <th>Net</th>
                        <th>Paid</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th aria-label="actions" />
                      </tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((inv) => (
                        <tr key={inv.id}>
                          <td className="dash-table__primary">{inv.invoice_number}</td>
                          <td>
                            {inv.student_name || <span className="bursar-muted">Unassigned</span>}
                            {inv.index_number ? <span className="bursar-sub">{inv.index_number}</span> : null}
                          </td>
                          <td>{inv.fee_type}</td>
                          <td>{money(inv.net_amount)}</td>
                          <td>{money(inv.amount_paid)}</td>
                          <td><strong>{money(inv.balance)}</strong></td>
                          <td><StatusBadge status={inv.status} /></td>
                          <td>
                            <button type="button" className="bursar-link" onClick={() => setSelected(inv)}>View</button>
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

      {selected && (
        <StatementDrawer invoice={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function NewInvoiceForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [feeType, setFeeType] = useState('Tuition');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [studentId, setStudentId] = useState('');
  const [description, setDescription] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      bursarApi.createInvoice({
        student_id: studentId ? Number(studentId) : 0,
        fee_type: feeType,
        description,
        total_amount: Number(amount),
        due_date: dueDate || undefined,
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
        if (Number(amount) > 0) mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><ReceiptText size={16} /> New invoice</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Fee type<input value={feeType} onChange={(e) => setFeeType(e.target.value)} /></label>
        <label>Amount (UGX)<input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
        <label>Due date<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
        <label>Student ID (optional)<input type="number" min="0" value={studentId} onChange={(e) => setStudentId(e.target.value)} /></label>
        <label className="bursar-form__wide">Description<input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending || Number(amount) <= 0}>
          {mutation.isPending ? 'Savingâ€¦' : 'Create invoice'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Statement drawer                                                   */
/* ------------------------------------------------------------------ */

function StatementDrawer({ invoice, onClose }: { invoice: BursarInvoice; onClose: () => void }) {
  const query = useQuery({
    queryKey: ['bursar', 'statement', invoice.id],
    queryFn: ({ signal }) => bursarApi.getStatement(invoice.id, signal),
  });

  return (
    <div className="bursar-drawer" role="dialog" aria-modal="true">
      <div className="bursar-drawer__backdrop" onClick={onClose} />
      <div className="bursar-drawer__panel">
        <div className="bursar-form__head">
          <h3><FileText size={16} /> {invoice.invoice_number}</h3>
          <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="bursar-detail-grid">
          <div><span>Student</span><strong>{invoice.student_name || 'Unassigned'}</strong></div>
          <div><span>Fee type</span><strong>{invoice.fee_type}</strong></div>
          <div><span>Net amount</span><strong>{money(invoice.net_amount)}</strong></div>
          <div><span>Paid</span><strong>{money(invoice.amount_paid)}</strong></div>
          <div><span>Balance</span><strong>{money(invoice.balance)}</strong></div>
          <div><span>Due</span><strong>{formatDate(invoice.due_date)}</strong></div>
        </div>

        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {query.data && (
            query.data.payments.length === 0 ? (
              <Empty label={query.data.note || 'No linked receipts yet.'} />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Reference</th><th>Method</th><th>Amount</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {query.data.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="dash-table__primary">{p.payment_reference}</td>
                        <td>{p.payment_method}</td>
                        <td>{money(p.amount_received)}</td>
                        <td>{formatDate(p.payment_date)}</td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </QueryState>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Payments                                                           */
/* ------------------------------------------------------------------ */

const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Mobile Money', 'Cheque', 'Card', 'Online'];

function PaymentsView() {
  const queryClient = useQueryClient();
  const [method, setMethod] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [method, search]);

  const query = useQuery({
    queryKey: ['bursar', 'payments', { method, search, page }],
    queryFn: ({ signal }) => bursarApi.getPayments({ method, q: search, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });

  const data = query.data as PaymentList | undefined;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reference, receipt or student" />
        </div>
        <select value={method} onChange={(e) => setMethod(e.target.value)} className="bursar-select">
          <option value="">All methods</option>
          {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> Record payment
        </button>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Payments" value={data.summary.payments.toLocaleString()} tone="navy" />
          <StatCard label="Collected" value={money(data.summary.collected)} tone="green" />
        </div>
      )}

      {showForm && (
        <RecordPaymentForm
          onClose={() => setShowForm(false)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ['bursar'] })}
        />
      )}

      <Panel title="Payment Ledger" action={<span className="dash-panel__tag">{data?.page.total ?? 0} records</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No payments match your filters." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Student</th>
                        <th>Method</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((p) => (
                        <tr key={p.id}>
                          <td className="dash-table__primary">{p.payment_reference}</td>
                          <td>{p.student_name || <span className="bursar-muted">Unassigned</span>}</td>
                          <td>{p.payment_method}</td>
                          <td><strong>{money(p.amount_received)}</strong></td>
                          <td>{formatDate(p.payment_date)}</td>
                          <td><StatusBadge status={p.status} /></td>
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

function RecordPaymentForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const invoicesQuery = useQuery({
    queryKey: ['bursar', 'open-invoices'],
    queryFn: ({ signal }) => bursarApi.getDebtors({ per_page: 100 }, signal),
  });
  const debtors = invoicesQuery.data as DebtorList | undefined;

  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');

  const selected = debtors?.page.rows.find((inv) => String(inv.id) === invoiceId);

  const mutation = useMutation({
    mutationFn: () =>
      bursarApi.recordPayment({
        invoice_id: Number(invoiceId),
        amount: Number(amount),
        payment_method: method,
        transaction_ref: reference,
        notes,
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
        if (Number(invoiceId) > 0 && Number(amount) > 0) mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><CircleDollarSign size={16} /> Record a payment</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label className="bursar-form__wide">
          Invoice
          <select value={invoiceId} onChange={(e) => { setInvoiceId(e.target.value); setAmount(''); }} required>
            <option value="">Select an open invoiceâ€¦</option>
            {debtors?.page.rows.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.invoice_number} â€” {money(inv.balance)} due ({inv.student_name || 'unassigned'})
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <label className="bursar-form__wide">
            Amount (balance: {money(selected.balance)})
            <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </label>
        )}
        <label>Method
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label>Transaction ref<input value={reference} onChange={(e) => setReference(e.target.value)} /></label>
        <label className="bursar-form__wide">Notes<input value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending || !selected || Number(amount) <= 0}>
          {mutation.isPending ? 'Savingâ€¦' : 'Record payment'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Collections                                                        */
/* ------------------------------------------------------------------ */

function CollectionsView() {
  const query = useQuery({ queryKey: ['bursar', 'collections'], queryFn: ({ signal }) => bursarApi.getCollections(signal) });
  const data = query.data;
  const max = data ? Math.max(1, ...data.summary.daily.map((d) => d.total)) : 1;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Transactions" value={data.summary.transactions.toLocaleString()} tone="navy" />
            <StatCard label="Total Collected" value={money(data.summary.total)} tone="green" />
            <StatCard label="Collection Days" value={String(data.summary.daily.length)} tone="blue" />
          </div>

          <Panel title="Daily Collections">
            {data.summary.daily.length === 0 ? (
              <Empty label="No collections recorded yet." />
            ) : (
              <div className="bursar-bars">
                {data.summary.daily.slice(0, 30).map((d) => (
                  <div className="bursar-bar" key={d.date}>
                    <span className="bursar-bar__label">{formatDate(d.date)}</span>
                    <div className="bursar-bar__track">
                      <span className="bursar-bar__fill" style={{ width: `${Math.max(4, (d.total / max) * 100)}%` }} />
                    </div>
                    <span className="bursar-bar__value">{compact(d.total)}</span>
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
/* Debtors                                                            */
/* ------------------------------------------------------------------ */

function DebtorsView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const query = useQuery({
    queryKey: ['bursar', 'debtors', { search, page }],
    queryFn: ({ signal }) => bursarApi.getDebtors({ q: search, page, per_page: 12 }, signal),
    placeholderData: (prev) => prev,
  });
  const data = query.data as DebtorList | undefined;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <div className="bursar-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or invoice" />
        </div>
      </div>

      {data && (
        <div className="bursar-stats bursar-stats--compact">
          <StatCard label="Open Invoices" value={data.summary.count.toLocaleString()} tone="navy" />
          <StatCard label="Total Outstanding" value={money(data.summary.outstanding)} tone="red" />
          <StatCard label="Current" value={money(data.summary.buckets.current)} tone="green" />
          <StatCard label="60+ days" value={money(data.summary.buckets.days60 + data.summary.buckets.days90)} tone="gold" />
        </div>
      )}

      <Panel title="Debtors & Balances" action={<span className="dash-panel__tag">{data?.page.total ?? 0} open</span>}>
        <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
          {data && (
            <>
              {data.page.rows.length === 0 ? (
                <Empty label="No outstanding balances." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Student</th>
                        <th>Balance</th>
                        <th>Due</th>
                        <th>Overdue</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.page.rows.map((inv) => (
                        <tr key={inv.id}>
                          <td className="dash-table__primary">{inv.invoice_number}</td>
                          <td>{inv.student_name || <span className="bursar-muted">Unassigned</span>}</td>
                          <td><strong>{money(inv.balance)}</strong></td>
                          <td>{formatDate(inv.due_date)}</td>
                          <td>{inv.days_overdue && inv.days_overdue > 0 ? `${inv.days_overdue} days` : 'â€”'}</td>
                          <td><StatusBadge status={inv.status} /></td>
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
/* Fee structures                                                     */
/* ------------------------------------------------------------------ */

function FeesView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['bursar', 'fees'], queryFn: ({ signal }) => bursarApi.getFeeStructures(signal) });
  const data = query.data;

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="bursar-muted">Programme & catalogue fee structures</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> Add fee
        </button>
      </div>

      {showForm && <NewFeeForm onClose={() => setShowForm(false)} onSaved={() => queryClient.invalidateQueries({ queryKey: ['bursar'] })} />}

      <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
        {data && (
          <>
            <Panel title="Fee Catalogue" action={<span className="dash-panel__tag">{data.summary.catalogue} items</span>}>
              {data.catalogue.length === 0 ? (
                <Empty label="No catalogue fees configured." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Fee</th><th>Type</th><th>Amount</th><th>Level</th><th>Year</th><th>Mandatory</th></tr>
                    </thead>
                    <tbody>
                      {data.catalogue.map((f) => (
                        <tr key={f.id}>
                          <td className="dash-table__primary">{f.fee_name}</td>
                          <td>{f.fee_type || 'â€”'}</td>
                          <td>{money(f.amount)}</td>
                          <td>{f.level || 'All'}</td>
                          <td>{f.academic_year || 'â€”'}</td>
                          <td>{f.is_mandatory ? 'Yes' : 'No'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel title="Programme Fee Structure" action={<span className="dash-panel__tag">{data.summary.detail} rows</span>}>
              {data.detail.length === 0 ? (
                <Empty label="No programme fees configured." />
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Programme</th><th>Level</th><th>Year</th><th>Semester</th><th>Fee type</th><th>Amount</th></tr>
                    </thead>
                    <tbody>
                      {data.detail.map((f) => (
                        <tr key={f.id}>
                          <td className="dash-table__primary">{f.program}</td>
                          <td>{f.level}</td>
                          <td>{f.academic_year}</td>
                          <td>{f.semester}</td>
                          <td>{f.fee_type}</td>
                          <td>{money(f.amount)}</td>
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
    </div>
  );
}

function NewFeeForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Tuition');
  const [amount, setAmount] = useState('');
  const [program, setProgram] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [level, setLevel] = useState('');
  const [mandatory, setMandatory] = useState(true);

  const mutation = useMutation({
    mutationFn: () =>
      bursarApi.createFeeStructure({
        fee_name: name,
        fee_type: type,
        amount: Number(amount),
        program_name: program,
        academic_year: year,
        level,
        is_mandatory: mandatory,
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
        if (name.trim() && Number(amount) > 0) mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><Wallet size={16} /> Add fee structure</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Fee name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Fee type<input value={type} onChange={(e) => setType(e.target.value)} /></label>
        <label>Amount (UGX)<input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
        <label>Programme<input value={program} onChange={(e) => setProgram(e.target.value)} /></label>
        <label>Academic year<input value={year} onChange={(e) => setYear(e.target.value)} /></label>
        <label>Level<input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="e.g. Year 1" /></label>
        <label className="bursar-check">
          <input type="checkbox" checked={mandatory} onChange={(e) => setMandatory(e.target.checked)} /> Mandatory
        </label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending || !name.trim() || Number(amount) <= 0}>
          {mutation.isPending ? 'Savingâ€¦' : 'Add fee'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Payroll                                                            */
/* ------------------------------------------------------------------ */

function PayrollView() {
  const query = useQuery({ queryKey: ['bursar', 'payroll'], queryFn: ({ signal }) => bursarApi.getPayroll(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Payroll Employees" value={data.summary.employees.toLocaleString()} tone="navy" />
            <StatCard label="Monthly Basic Bill" value={money(data.summary.monthlyBill)} tone="gold" />
            <StatCard label="Payroll Runs" value={String(data.runs.length)} tone="blue" />
          </div>

          <Panel title="Recent Payroll Runs" action={<span className="dash-panel__tag">{data.runs.length} runs</span>}>
            {data.runs.length === 0 ? (
              <Empty label="No payroll runs recorded." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Period</th><th>Dates</th><th>Gross</th><th>Net</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.runs.map((r) => (
                      <tr key={r.id}>
                        <td className="dash-table__primary">{r.period}</td>
                        <td>{formatDate(r.start_date)} â€“ {formatDate(r.end_date)}</td>
                        <td>{money(r.total_gross)}</td>
                        <td>{money(r.total_net)}</td>
                        <td><StatusBadge status={r.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Payroll Employees" action={<span className="dash-panel__tag">{data.employees.length} staff</span>}>
            {data.employees.length === 0 ? (
              <Empty label="No payroll employees configured." />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Staff</th><th>Department</th><th>Grade</th><th>Basic salary</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.employees.map((e) => (
                      <tr key={e.id}>
                        <td className="dash-table__primary">{e.name}</td>
                        <td>{e.department || 'â€”'}</td>
                        <td>{e.salary_grade || 'â€”'}</td>
                        <td>{money(e.basic_salary)}</td>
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
/* Chart of accounts                                                  */
/* ------------------------------------------------------------------ */

function AccountsView() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const query = useQuery({ queryKey: ['bursar', 'accounts'], queryFn: ({ signal }) => bursarApi.getChartAccounts(signal) });
  const data = query.data;
  const types = useMemo(() => (data ? Object.keys(data.byType).sort() : []), [data]);

  return (
    <div className="bursar-stack">
      <div className="bursar-toolbar">
        <span className="bursar-muted">General ledger structure</span>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> Add account
        </button>
      </div>

      {showForm && <NewAccountForm onClose={() => setShowForm(false)} onSaved={() => queryClient.invalidateQueries({ queryKey: ['bursar'] })} />}

      <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
        {data && (
          types.length === 0 ? (
            <Panel title="Chart of Accounts"><Empty label="No accounts configured." /></Panel>
          ) : (
            types.map((type) => (
              <Panel key={type} title={type} action={<span className="dash-panel__tag">{data.byType[type].length}</span>}>
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Code</th><th>Account</th><th>Description</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {data.byType[type].map((a) => (
                        <tr key={a.id}>
                          <td className="dash-table__primary">{a.account_code}</td>
                          <td>{a.account_name}</td>
                          <td>{a.description || 'â€”'}</td>
                          <td><StatusBadge status={a.is_active ? 'Active' : 'Inactive'} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            ))
          )
        )}
      </QueryState>
    </div>
  );
}

function NewAccountForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('Asset');
  const [description, setDescription] = useState('');

  const mutation = useMutation({
    mutationFn: () => bursarApi.createAccount({ account_code: code, account_name: name, account_type: type, description }),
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
        if (code.trim() && name.trim()) mutation.mutate();
      }}
    >
      <div className="bursar-form__head">
        <h3><Landmark size={16} /> Add ledger account</h3>
        <button type="button" className="bursar-icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="bursar-form__grid">
        <label>Account code<input value={code} onChange={(e) => setCode(e.target.value)} required /></label>
        <label>Account name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="bursar-form__wide">Description<input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
      </div>
      {mutation.isError && <p className="bursar-form__error">{mutation.error instanceof Error ? mutation.error.message : 'Could not save.'}</p>}
      <div className="bursar-form__actions">
        <button type="button" className="dash-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="dash-btn dash-btn--gold" disabled={mutation.isPending || !code.trim() || !name.trim()}>
          {mutation.isPending ? 'Savingâ€¦' : 'Add account'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Providers                                                          */
/* ------------------------------------------------------------------ */

function ProvidersView() {
  const query = useQuery({ queryKey: ['bursar', 'providers'], queryFn: ({ signal }) => bursarApi.getProviders(signal) });
  const data = query.data;

  return (
    <QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => query.refetch()}>
      {data && (
        <div className="bursar-stack">
          <div className="bursar-stats bursar-stats--compact">
            <StatCard label="Providers" value={String(data.summary.providers)} tone="navy" />
            <StatCard label="Enabled" value={String(data.summary.enabled)} tone="green" />
          </div>
          <Panel title="Payment Providers" action={<span className="dash-panel__tag">{data.providers.length} configured</span>}>
            {data.providers.length === 0 ? (
              <Empty label="No payment providers configured." />
            ) : (
              <div className="bursar-providers">
                {data.providers.map((p) => (
                  <div className="bursar-provider" key={p.id}>
                    <span className="bursar-provider__icon"><Plug size={18} /></span>
                    <div className="bursar-provider__body">
                      <strong>{p.provider_name}</strong>
                      <span>{p.provider_type} Â· {p.status}{p.is_test_mode ? ' Â· test' : ''}</span>
                    </div>
                    <StatusBadge status={p.is_enabled ? 'Enabled' : p.status} />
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
/* Shell                                                              */
/* ------------------------------------------------------------------ */

const NAV: { key: BursarSection; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'invoices', label: 'Invoices', icon: FileText },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'collections', label: 'Collections', icon: CalendarDays },
  { key: 'debtors', label: 'Debtors', icon: AlertTriangle },
  { key: 'fees', label: 'Fee Structures', icon: Wallet },
  { key: 'payroll', label: 'Payroll', icon: Users },
  { key: 'accounts', label: 'Chart of Accounts', icon: Landmark },
  { key: 'providers', label: 'Providers', icon: Plug },
];

function ActiveView({ section }: { section: BursarSection }) {
  switch (section) {
    case 'invoices': return <InvoicesView />;
    case 'payments': return <PaymentsView />;
    case 'collections': return <CollectionsView />;
    case 'debtors': return <DebtorsView />;
    case 'fees': return <FeesView />;
    case 'payroll': return <PayrollView />;
    case 'accounts': return <AccountsView />;
    case 'providers': return <ProvidersView />;
    default: return <OverviewView />;
  }
}

export default function BursarWorkspace({
  module,
  groupTitle,
}: {
  module: DashboardModule;
  groupTitle: string;
}) {
  const [section, setSection] = useState<BursarSection>(() => sectionForModule(module));

  useEffect(() => {
    setSection(sectionForModule({ title: module.title, key: module.key }));
  }, [module.title, module.key]);

  return (
    <div className="bursar">
      <div className="dash-module-page__head">
        <div>
          <Link to="/dashboard" className="dash-back">
            <ChevronLeft size={16} /> Dashboard
          </Link>
          <p className="dash-module-page__group">{groupTitle}</p>
          <h1>Finance &amp; Bursary</h1>
        </div>
        {module.href && (
          <a className="dash-btn dash-btn--glass" href={phpUrl(module.href)} target="_blank" rel="noopener noreferrer">
            Open legacy module <ExternalLink size={15} />
          </a>
        )}
      </div>

      <nav className="bursar-nav" aria-label="Finance sections">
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
