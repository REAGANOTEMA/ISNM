export interface BursarInvoice {
  id: number;
  invoice_number: string;
  student_id: number;
  student_name: string;
  index_number: string;
  fee_type: string;
  description?: string;
  total_amount: number;
  net_amount: number;
  amount_paid: number;
  balance: number;
  status: string;
  due_date: string;
  issue_date: string;
  days_overdue?: number;
}

export interface BursarPayment {
  id: number;
  payment_reference: string;
  student_id: number;
  student_name: string;
  invoice_id?: number | null;
  amount_received: number;
  payment_method: string;
  payment_date: string;
  transaction_ref?: string;
  slip_number?: string | null;
  status: string;
  notes?: string;
}

export interface BursarOverview {
  summary: {
    invoices: number;
    billed: number;
    collected: number;
    outstanding: number;
    debtors: number;
    payments: number;
    activeStudents: number;
    payrollEmployees: number;
    payrollMonthly: number;
  };
  monthly: { month: string; total: number; count: number }[];
  methods: { method: string; total: number; count: number }[];
  recent: BursarPayment[];
  topDebtors: BursarInvoice[];
  generatedAt: string;
}

export interface Paged<T> {
  rows: T[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
}

export interface InvoiceList {
  summary: { invoices: number; billed: number; collected: number; outstanding: number };
  page: Paged<BursarInvoice>;
}

export interface PaymentList {
  summary: { payments: number; collected: number };
  page: Paged<BursarPayment>;
}

export interface CollectionsData {
  rangeDays: number | null;
  summary: {
    transactions: number;
    total: number;
    daily: { date: string; transactions: number; total: number }[];
    recent: BursarPayment[];
  };
}

export interface DebtorList {
  summary: {
    count: number;
    outstanding: number;
    buckets: { current: number; days30: number; days60: number; days90: number };
  };
  page: Paged<BursarInvoice>;
}

export interface FeeDetail {
  id: number;
  program: string;
  level: string;
  academic_year: string;
  semester: string;
  fee_type: string;
  amount: number;
  description: string;
  is_active: number;
}

export interface FeeCatalogue {
  id: number;
  fee_name: string;
  fee_type: string;
  amount: number;
  program_name: string | null;
  academic_year: string;
  semester: string | null;
  level: string | null;
  is_mandatory: number;
  is_active: number;
}

export interface FeeStructuresData {
  detail: FeeDetail[];
  catalogue: FeeCatalogue[];
  programs: string[];
  summary: { detail: number; catalogue: number };
}

export interface PayrollEmployee {
  id: number;
  staff_id: number;
  basic_salary: number;
  salary_grade: string;
  status: string;
  name: string;
  department: string;
}

export interface PayrollData {
  summary: { employees: number; monthlyBill: number };
  employees: PayrollEmployee[];
  runs: {
    id: number;
    period: string;
    start_date: string;
    end_date: string;
    total_gross: number;
    total_net: number;
    status: string;
    employee_count: number;
  }[];
  periods: { id: number; period_name: string; start_date: string; end_date: string; status: string }[];
}

export interface AccountRow {
  id: number;
  account_code: string;
  account_name: string;
  account_type: string;
  description: string;
  is_active: number;
}

export interface ChartAccountsData {
  accounts: AccountRow[];
  byType: Record<string, AccountRow[]>;
  summary: { accounts: number; types: number };
}

export interface ProviderRow {
  id: number;
  provider_key: string;
  provider_name: string;
  provider_type: string;
  is_enabled: number;
  status: string;
  is_test_mode: number;
  supported_currencies: string | null;
}

export interface ProvidersData {
  providers: ProviderRow[];
  summary: { providers: number; enabled: number };
}

export interface StatementData {
  invoice: BursarInvoice & Record<string, unknown>;
  payments: BursarPayment[];
  note: string | null;
}
