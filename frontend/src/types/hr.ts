export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
}

export interface CountRow {
  department?: string;
  role_name?: string;
  count: number;
}

export interface HrAttendanceSummary {
  date: string;
  total: number;
  present: number;
  late: number;
  absent: number;
  on_leave: number;
}

export interface Indicator {
  id: number;
  indicator_name: string;
  indicator_category: string;
  target_value: number;
  actual_value: number | null;
  status: string;
}

export interface PayrollRun {
  id: number;
  period: string;
  start_date: string;
  end_date: string;
  total_gross: number;
  total_net: number;
  status: string;
}

export interface HrOverview {
  summary: {
    total: number;
    active: number;
    teaching: number;
    nonTeaching: number;
    payrollEmployees: number;
    payrollBasic: number;
    allowances: number;
    deductions: number;
    leaveTypes: number;
    pendingLeave: number;
    vacancies: number;
    applications: number;
    trainings: number;
  };
  byDepartment: { department: string; count: number }[];
  byRole: { role_name: string; count: number }[];
  latestRun: PayrollRun | null;
  attendance: HrAttendanceSummary | null;
  indicators: Indicator[];
  generatedAt: string;
}

export interface StaffRow {
  id: number;
  staff_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  department: string | null;
  role_name: string;
  role_id: number | null;
  is_active: number;
  status: string;
  staff_category: string | null;
  gender: string | null;
  hire_date: string | null;
  profile_photo: string | null;
  highest_qualification: string | null;
}

export interface StaffList extends Paged<StaffRow> {
  departments: string[];
}

export interface StaffDetailProfile {
  id: number;
  staff_id: number;
  profile_picture: string | null;
  bio: string | null;
  qualifications: string | null;
  specialization: string | null;
  office_location: string | null;
  office_phone: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
}

export interface StaffDetailStaff extends StaffRow {
  date_of_birth: string | null;
  year_of_experience: number | null;
  address: string | null;
  marital_status: string | null;
  nationality: string | null;
  religion: string | null;
}

export interface StaffPayroll {
  id: number;
  staff_id: number;
  bank_name: string | null;
  bank_account: string | null;
  salary_type: string | null;
  salary_grade: string | null;
  basic_salary: number;
  housing_allowance: number;
  transport_allowance: number;
  hire_date: string | null;
  status: string;
}

export interface AllowanceRow {
  id: number;
  allowance_type: string;
  amount: number;
  month: string | null;
  is_recurring: number;
  created_at: string;
}

export interface DeductionRow {
  id: number;
  deduction_type: string;
  amount: number;
  month: string | null;
  is_recurring: number;
  created_at: string;
}

export interface LeaveBalanceRow {
  id: number;
  year: string | number;
  total_days: number | string;
  used_days: number | string;
  remaining_days: number | string;
  leave_type: string;
}

export interface StaffAttendanceRow {
  id: number;
  date: string;
  status: string;
  time_in: string | null;
  time_out: string | null;
  remarks: string | null;
}

export interface LeaveRequestRow {
  id: number;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: string;
  created_at: string;
  leave_type: string;
}

export interface StaffDetail {
  staff: StaffDetailStaff;
  profile: StaffDetailProfile | null;
  payroll: StaffPayroll | null;
  allowances: AllowanceRow[];
  deductions: DeductionRow[];
  leave: LeaveBalanceRow[];
  attendance: StaffAttendanceRow[];
  requests: LeaveRequestRow[];
}

export interface DepartmentRow {
  id: number;
  name: string;
  code: string;
  status: string;
  staff_count: number;
  active_count: number;
}

export interface StaffDepartmentRow {
  id: number;
  department_name: string;
  department_code: string;
  department_level: string | null;
  description: string | null;
  is_active: number;
}

export interface DepartmentsData {
  departments: DepartmentRow[];
  staffDepartments: StaffDepartmentRow[];
  byDepartment: { department: string; count: number }[];
}

export interface PayrollEmployee {
  id: number;
  staff_id: number;
  staff_name: string;
  position: string | null;
  department: string | null;
  basic_salary: number;
  housing_allowance: number;
  transport_allowance: number;
  gross: number;
  bank_name: string | null;
  status: string;
}

export interface AllowanceType {
  id: number;
  allowance_code: string;
  allowance_name: string;
  is_taxable: number;
  status: string;
}

export interface DeductionType {
  id: number;
  deduction_code: string;
  deduction_name: string;
  is_statutory: number;
  category: string;
  status: string;
}

export interface PayrollPeriod {
  id: number;
  period_name: string;
  start_date: string;
  end_date: string;
  status: string;
}

export interface PayrollData {
  employees: PayrollEmployee[];
  summary: {
    employees: number;
    basic: number;
    housing: number;
    transport: number;
    allowances: number;
    deductions: number;
  };
  allowanceTypes: AllowanceType[];
  deductionTypes: DeductionType[];
  runs: PayrollRun[];
  periods: PayrollPeriod[];
}

export interface LeaveType {
  id: number;
  type_name: string;
  days_per_year: number | string | null;
  default_days: number | string | null;
  is_paid: number;
  is_active: number;
}

export interface LeaveRequestFull {
  id: number;
  staff_id: number;
  staff_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: string;
  created_at: string;
}

export interface LeaveData {
  types: LeaveType[];
  requests: LeaveRequestFull[];
  summary: { balances: number; remaining: number; pending: number };
  byType: { leave_type: string; entries: number; remaining: number }[];
}

export interface HrAttendanceData {
  latestDate: string | null;
  summary: HrAttendanceSummary | null;
  rows: (StaffAttendanceRow & { staff_id: number; staff_name: string; department: string | null })[];
  recent: { date: string; status: string; count: number }[];
}

export interface AppraisalRow {
  id: number;
  staff_id: number;
  staff_name: string;
  appraisal_period: string | null;
  rating: string | null;
  comments: string | null;
  status: string;
  created_at: string;
}

export interface PerformanceData {
  indicators: Indicator[];
  appraisals: AppraisalRow[];
}

export interface VacancyRow {
  id: number;
  title: string;
  department_id: number | null;
  department_name: string | null;
  salary_range: string | null;
  status: string;
  posted_date: string | null;
  closing_date: string | null;
  applications: number;
}

export interface ApplicationRow {
  id: number;
  vacancy_id: number;
  vacancy_title: string | null;
  applicant_name: string;
  applicant_email: string | null;
  applicant_phone: string | null;
  status: string;
  created_at: string;
}

export interface RecruitmentData {
  vacancies: VacancyRow[];
  applications: ApplicationRow[];
}

export interface TrainingRow {
  id: number;
  staff_id: number;
  staff_name: string;
  training_name: string;
  training_type: string | null;
  provider: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  cost: number;
}

export interface TrainingCatalogueRow {
  id: number;
  name: string;
  training_type: string | null;
  provider: string | null;
  start_date: string | null;
  end_date: string | null;
  max_participants: number | null;
  status: string;
}

export interface TrainingData {
  trainings: TrainingRow[];
  catalogue: TrainingCatalogueRow[];
  summary: { records: number; totalCost: number };
}
