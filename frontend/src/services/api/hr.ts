import { apiGet, apiPost } from '@/services/api/client';
import type {
  DepartmentsData,
  HrAttendanceData,
  HrOverview,
  LeaveData,
  PayrollData,
  PerformanceData,
  RecruitmentData,
  StaffDetail,
  StaffList,
  TrainingData,
} from '@/types/hr';

function qs(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    query.set(key, String(value));
  }
  const str = query.toString();
  return str ? `?${str}` : '';
}

export const hrApi = {
  getOverview: (signal?: AbortSignal) => apiGet<HrOverview>('/hr/overview', signal),

  getStaff: (
    params: { q?: string; department?: string; status?: string; category?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<StaffList>(`/hr/staff${qs(params)}`, signal),

  getStaffDetail: (id: number, signal?: AbortSignal) =>
    apiGet<StaffDetail>(`/hr/staff_detail${qs({ id })}`, signal),

  getDepartments: (signal?: AbortSignal) => apiGet<DepartmentsData>('/hr/departments', signal),

  getPayroll: (signal?: AbortSignal) => apiGet<PayrollData>('/hr/payroll', signal),

  getLeave: (signal?: AbortSignal) => apiGet<LeaveData>('/hr/leave', signal),

  getAttendance: (signal?: AbortSignal) => apiGet<HrAttendanceData>('/hr/attendance', signal),

  getPerformance: (signal?: AbortSignal) => apiGet<PerformanceData>('/hr/performance', signal),

  getRecruitment: (signal?: AbortSignal) => apiGet<RecruitmentData>('/hr/recruitment', signal),

  getTraining: (signal?: AbortSignal) => apiGet<TrainingData>('/hr/training', signal),

  updateStaff: (payload: Record<string, string | number>) =>
    apiPost<{ staff: unknown }>('/hr/update_staff', payload),

  recordAttendance: (payload: { staff_id: number; date?: string; status: string; remarks?: string }) =>
    apiPost<{ id: number }>('/hr/record_attendance', payload),

  submitLeave: (payload: {
    staff_id: number;
    leave_type_id: number;
    start_date: string;
    end_date: string;
    reason?: string;
  }) => apiPost<{ id: number }>('/hr/submit_leave', payload),

  reviewLeave: (payload: { id: number; status: string }) =>
    apiPost<{ id: number; status: string }>('/hr/review_leave', payload),
};
