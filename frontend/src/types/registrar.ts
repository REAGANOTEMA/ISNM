export interface Paged<T> {
  rows: T[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
}

export interface RegistrarStudentRow {
  id: number;
  student_number: string | null;
  registration_number: string | null;
  index_number: string | null;
  full_name: string | null;
  first_name: string | null;
  surname: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  program: string | null;
  current_year: string | null;
  level: string | null;
  status: string | null;
  registration_status: string | null;
  created_at: string | null;
}

export interface PendingAdmission {
  id: number;
  first_name: string | null;
  middle_name: string | null;
  last_name: string | null;
  student_number: string | null;
  program: string | null;
  level: string | null;
  intake_year: string | null;
  intake_period: string | null;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  submitted_by: string | null;
  status: string | null;
  rejection_reason: string | null;
  created_at: string | null;
}

export interface RegistrarOverview {
  summary: {
    students: number;
    activeStudents: number;
    male: number;
    female: number;
    programs: number;
    courses: number;
    pendingAdmissions: number;
    applicants: number;
    openCases: number;
    billed: number;
    collected: number;
    outstanding: number;
    avgAttendance: number;
    belowAttendance: number;
  };
  byProgram: { program: string; count: number }[];
  byLevel: { level: string; count: number }[];
  recent: RegistrarStudentRow[];
  pending: PendingAdmission[];
  generatedAt: string;
}

export interface StudentList {
  summary: { total: number; active: number };
  programs: string[];
  page: Paged<RegistrarStudentRow>;
}

export interface StudentRecord {
  id: number;
  student_number: string | null;
  registration_number: string | null;
  index_number: string | null;
  national_student_id_number: string | null;
  first_name: string | null;
  surname: string | null;
  other_name: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  mobile_number: string | null;
  program: string | null;
  course: string | null;
  current_year: string | null;
  year_of_study: string | null;
  level: string | null;
  set_name: string | null;
  current_semester: string | null;
  intake_date: string | null;
  date_of_birth: string | null;
  gender: string | null;
  nationality: string | null;
  address: string | null;
  district: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  emergency_contact_email: string | null;
  sponsor: string | null;
  marital_status: string | null;
  religion: string | null;
  student_category: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  guardian_email: string | null;
  profile_picture: string | null;
  passport_photo: string | null;
  status: string | null;
  registration_status: string | null;
  academic_year: string | null;
  intake_year: string | null;
  intake_period: string | null;
  admission_date: string | null;
  class_name: string | null;
  stream: string | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AcademicProfile {
  academic_year: string | null;
  semester: string | null;
  status: string | null;
  gpa: string | null;
  cumulative_gpa: string | null;
  total_credits: string | null;
  earned_credits: string | null;
  academic_standing: string | null;
  advisor_name: string | null;
  advisor_email: string | null;
  current_program: string | null;
  current_year: string | null;
  current_semester: string | null;
  remarks: string | null;
}

export interface AcademicRecord {
  id: number;
  semester: string | null;
  academic_year: string | null;
  subject: string | null;
  course_code: string | null;
  grade: string | null;
  marks: string | null;
  credits: string | null;
  gpa: string | null;
  cgpa: string | null;
  remarks: string | null;
  created_at: string | null;
}

export interface CourseRegistration {
  id: number;
  course_id: number | null;
  academic_year: string | null;
  semester: string | null;
  registration_date: string | null;
  status: string | null;
  course_code: string | null;
  course_name: string | null;
  credit_hours: string | null;
}

export interface AttendanceProfile {
  id: number;
  academic_year: string | null;
  semester: string | null;
  total_days: number | null;
  days_present: number | null;
  days_absent: number | null;
  days_excused: number | null;
  attendance_rate: string | null;
}

export interface StudentFinance {
  total_fees: number;
  total_paid: number;
  balance: number;
  scholarship_amount: number;
  fee_status: string | null;
  last_payment_date: string | null;
  next_due_date: string | null;
  academic_year: string | null;
  semester: string | null;
  status: string | null;
}

export interface StudentMedical {
  blood_group: string | null;
  height_cm: string | null;
  weight_kg: string | null;
  medical_conditions: string | null;
  allergies: string | null;
  medications: string | null;
  emergency_medical_notes: string | null;
  disability: string | null;
  insurance_provider: string | null;
  insurance_number: string | null;
  last_checkup_date: string | null;
}

export interface StudentLibrary {
  library_card_number: string | null;
  total_borrowed: string | null;
  currently_borrowed: string | null;
  overdue_books: string | null;
  fines_amount: number;
  status: string | null;
}

export interface DisciplineCase {
  id: number;
  student_id: number | null;
  case_type: string | null;
  incident_date: string | null;
  incident_type: string | null;
  description: string | null;
  severity: string | null;
  action_taken: string | null;
  notes: string | null;
  action_date: string | null;
  closed_date: string | null;
  status: string | null;
  created_at: string | null;
  student_name?: string;
  student_number?: string;
  program?: string;
}

export interface StudentDetail {
  student: StudentRecord;
  profile: AcademicProfile | null;
  records: AcademicRecord[];
  registrations: CourseRegistration[];
  attendance: AttendanceProfile[];
  finance: StudentFinance | null;
  medical: StudentMedical | null;
  library: StudentLibrary | null;
  discipline: DisciplineCase[];
}

export interface AdmissionsData {
  summary: {
    pending: number;
    open: number;
    approved: number;
    rejected: number;
    applicants: number;
    applications: number;
  };
  pending: PendingAdmission[];
}

export interface ProgramRow {
  id: number;
  program_code: string;
  program_name: string;
  program_type: string | null;
  department: string | null;
  duration_years: string | number | null;
  total_fee: number;
  status: string | null;
  created_at: string | null;
}

export interface ProgramsData {
  programs: ProgramRow[];
  byType: Record<string, ProgramRow[]>;
  summary: { programs: number; types: number };
}

export interface CourseRow {
  id: number;
  course_code: string;
  course_name: string;
  program: string | null;
  level: string | null;
  semester: string | null;
  credit_hours: string | null;
  is_compulsory: number | string | null;
  status: string | null;
}

export interface CourseList {
  programs: string[];
  page: Paged<CourseRow>;
}

export interface ResultRow {
  id: number;
  student_id: number | null;
  marks_obtained: string | null;
  grade: string | null;
  remarks: string | null;
  created_at: string | null;
  exam_name: string;
  exam_type: string;
  exam_date: string | null;
  academic_year: string;
  term: string;
  student_name: string;
  student_number: string;
  program: string;
}

export interface ResultsData {
  summary: { results: number; avgMark: number };
  page: Paged<ResultRow>;
}

export interface AttendanceRow {
  id: number;
  student_id: number | null;
  academic_year: string | null;
  semester: string | null;
  total_days: number | null;
  days_present: number | null;
  days_absent: number | null;
  days_excused: number | null;
  attendance_rate: string | null;
  student_name: string;
  student_number: string;
  program: string;
}

export interface AttendanceData {
  summary: { avgRate: number; below75: number; present: number; absent: number };
  page: Paged<AttendanceRow>;
}

export interface DisciplineData {
  cases: DisciplineCase[];
  summary: { cases: number; open: number };
}

export interface CalendarData {
  intakes: {
    id: number;
    intake_name: string | null;
    intake_month: string | null;
    intake_year: string | null;
    application_start: string | null;
    application_deadline: string | null;
    status: string | null;
    created_at: string | null;
  }[];
  semesters: {
    id: number;
    academic_year: string | null;
    semester_name: string | null;
    start_date: string | null;
    end_date: string | null;
    is_current: number | string | null;
    status: string | null;
  }[];
  calendar: {
    id: number;
    academic_year: string | null;
    start_date: string | null;
    end_date: string | null;
    is_current: number | string | null;
    status: string | null;
  }[];
  summary: { intakes: number; semesters: number };
}

export interface SettingRow {
  id: number;
  setting_key: string;
  setting_value: string | null;
  setting_group: string | null;
  description: string | null;
  updated_by: string | null;
  updated_at: string | null;
}

export interface SettingsData {
  settings: SettingRow[];
  groups: Record<string, SettingRow[]>;
  summary: { settings: number; groups: number };
}
