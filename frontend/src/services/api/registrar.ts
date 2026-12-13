import { apiGet, apiPost } from '@/services/api/client';
import type {
  AdmissionsData,
  AttendanceData,
  CalendarData,
  CourseList,
  DisciplineData,
  ProgramsData,
  RegistrarOverview,
  ResultsData,
  SettingsData,
  StudentDetail,
  StudentList,
} from '@/types/registrar';

function qs(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    query.set(key, String(value));
  }
  const str = query.toString();
  return str ? `?${str}` : '';
}

export const registrarApi = {
  getOverview: (signal?: AbortSignal) => apiGet<RegistrarOverview>('/registrar/overview', signal),

  getStudents: (
    params: { q?: string; program?: string; status?: string; gender?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<StudentList>(`/registrar/students${qs(params)}`, signal),

  getStudent: (id: number, signal?: AbortSignal) =>
    apiGet<StudentDetail>(`/registrar/student${qs({ id })}`, signal),

  getAdmissions: (signal?: AbortSignal) => apiGet<AdmissionsData>('/registrar/admissions', signal),

  getPrograms: (signal?: AbortSignal) => apiGet<ProgramsData>('/registrar/programs', signal),

  getCourses: (
    params: { q?: string; program?: string; level?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<CourseList>(`/registrar/courses${qs(params)}`, signal),

  getResults: (
    params: { q?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<ResultsData>(`/registrar/results${qs(params)}`, signal),

  getAttendance: (
    params: { q?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<AttendanceData>(`/registrar/attendance${qs(params)}`, signal),

  getDiscipline: (signal?: AbortSignal) => apiGet<DisciplineData>('/registrar/discipline', signal),

  getCalendar: (signal?: AbortSignal) => apiGet<CalendarData>('/registrar/calendar', signal),

  getSettings: (signal?: AbortSignal) => apiGet<SettingsData>('/registrar/settings', signal),

  updateStudent: (payload: Record<string, string | number>) =>
    apiPost<{ student: unknown }>('/registrar/update_student', payload),

  recordDiscipline: (payload: {
    student_id: number;
    incident_type: string;
    case_type?: string;
    description: string;
    severity?: string;
    action_taken?: string;
    incident_date?: string;
    status?: string;
  }) => apiPost<{ case: unknown }>('/registrar/record_discipline', payload),
};
