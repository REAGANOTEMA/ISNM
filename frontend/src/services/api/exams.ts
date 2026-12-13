import { apiGet, apiPost } from '@/services/api/client';
import type {
  ExamDetail,
  ExamOverview,
  ExamsData,
  GradesData,
  PublicationsData,
  ResultsData,
  SchedulesData,
} from '@/types/exams';

function qs(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    query.set(key, String(value));
  }
  const str = query.toString();
  return str ? `?${str}` : '';
}

export const examsApi = {
  getOverview: (signal?: AbortSignal) => apiGet<ExamOverview>('/exams/overview', signal),

  getExams: (
    params: { q?: string; type?: string; status?: string; term?: string; year?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<ExamsData>(`/exams/exams${qs(params)}`, signal),

  getExamDetail: (id: number, signal?: AbortSignal) =>
    apiGet<ExamDetail>(`/exams/exam_detail${qs({ id })}`, signal),

  getResults: (
    params: { exam_id?: number; grade?: string; q?: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) => apiGet<ResultsData>(`/exams/results${qs(params)}`, signal),

  getGrades: (signal?: AbortSignal) => apiGet<GradesData>('/exams/grades', signal),

  getSchedules: (signal?: AbortSignal) => apiGet<SchedulesData>('/exams/schedules', signal),

  getPublications: (signal?: AbortSignal) => apiGet<PublicationsData>('/exams/publications', signal),

  createExam: (payload: {
    name: string;
    type?: string;
    date?: string;
    duration?: number;
    total_marks: number;
    passing_marks: number;
    term?: string;
    academic_year?: string;
    status?: string;
  }) => apiPost<{ id: number }>('/exams/create_exam', payload),

  enterResult: (payload: {
    exam_id: number;
    student_id: number;
    marks_obtained: number;
    grade?: string;
    remarks?: string;
  }) => apiPost<{ id: number; grade: string; remarks: string }>('/exams/enter_result', payload),

  scheduleExam: (payload: {
    exam_id: number;
    date: string;
    start_time?: string;
    end_time?: string;
    room?: string;
    invigilator_id?: number;
  }) => apiPost<{ id: number }>('/exams/schedule_exam', payload),

  publishResults: (payload: { academic_year: string; semester?: string; status?: string }) =>
    apiPost<{ id: number }>('/exams/publish_results', payload),
};
