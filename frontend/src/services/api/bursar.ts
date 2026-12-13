import { apiGet, apiPost } from '@/services/api/client';
import type {
  ChartAccountsData,
  CollectionsData,
  DebtorList,
  FeeStructuresData,
  InvoiceList,
  BursarOverview,
  PaymentList,
  PayrollData,
  ProvidersData,
  StatementData,
} from '@/types/bursar';

function qs(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    query.set(key, String(value));
  }
  const str = query.toString();
  return str ? `?${str}` : '';
}

export const bursarApi = {
  getOverview: (signal?: AbortSignal) => apiGet<BursarOverview>('/bursar/overview', signal),

  getInvoices: (
    params: { status?: string; q?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<InvoiceList>(`/bursar/invoices${qs(params)}`, signal),

  getPayments: (
    params: { method?: string; q?: string; from?: string; to?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<PaymentList>(`/bursar/payments${qs(params)}`, signal),

  getCollections: (signal?: AbortSignal) => apiGet<CollectionsData>('/bursar/collections', signal),

  getDebtors: (
    params: { q?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<DebtorList>(`/bursar/debtors${qs(params)}`, signal),

  getFeeStructures: (signal?: AbortSignal) =>
    apiGet<FeeStructuresData>('/bursar/fee_structures', signal),

  getPayroll: (signal?: AbortSignal) => apiGet<PayrollData>('/bursar/payroll', signal),

  getChartAccounts: (signal?: AbortSignal) =>
    apiGet<ChartAccountsData>('/bursar/chart_accounts', signal),

  getProviders: (signal?: AbortSignal) => apiGet<ProvidersData>('/bursar/providers', signal),

  getStatement: (invoiceId: number, signal?: AbortSignal) =>
    apiGet<StatementData>(`/bursar/statement${qs({ invoice_id: invoiceId })}`, signal),

  recordPayment: (payload: {
    invoice_id: number;
    amount: number;
    payment_method: string;
    transaction_ref?: string;
    notes?: string;
  }) => apiPost<{ payment: unknown; invoice: { amount_paid: number; balance: number; status: string } }>(
    '/bursar/record_payment',
    payload,
  ),

  createInvoice: (payload: {
    student_id?: number;
    fee_type: string;
    description?: string;
    total_amount: number;
    due_date?: string;
  }) => apiPost<{ invoice: unknown }>('/bursar/create_invoice', payload),

  createFeeStructure: (payload: {
    fee_name: string;
    fee_type: string;
    amount: number;
    program_name?: string;
    academic_year?: string;
    semester?: string;
    level?: string;
    is_mandatory?: boolean;
  }) => apiPost<{ id: number }>('/bursar/create_fee_structure', payload),

  createAccount: (payload: {
    account_code: string;
    account_name: string;
    account_type: string;
    description?: string;
  }) => apiPost<{ id: number }>('/bursar/create_account', payload),
};
