export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
}

export interface ExamRow {
  id: number;
  name: string;
  type: string | null;
  subject_id: number | null;
  class_id: number | null;
  date: string | null;
  duration: number | null;
  total_marks: number | null;
  passing_marks: number | null;
  term: string | null;
  academic_year: string | null;
  status: string;
}

export interface ExamsData extends Paged<ExamRow> {
  filters: { types: string[]; terms: string[]; years: string[] };
}

export interface ExamOverview {
  summary: {
    total: number;
    completed: number;
    scheduled: number;
    results: number;
    avgMark: number;
    passed: number;
    failed: number;
    pending: number;
    gradeScales: number;
    schedules: number;
    publications: number;
  };
  grades: { grade: string; count: number }[];
  byType: { type: string; count: number }[];
  byTerm: { academic_year: string | null; term: string | null; count: number }[];
  recent: ExamRow[];
  generatedAt: string;
}

export interface ResultRow {
  id: number;
  exam_id: number;
  exam_name?: string;
  exam_type?: string | null;
  academic_year?: string | null;
  term?: string | null;
  student_id: number;
  marks_obtained: number | null;
  grade: string | null;
  remarks: string | null;
  created_at: string;
}

export interface ExamDetail {
  exam: ExamRow;
  results: ResultRow[];
  summary: { total: number; avgMark: number; passed: number; failed: number };
  schedules: ScheduleRow[];
}

export interface ResultsData extends Paged<ResultRow> {
  filters: { grades: string[]; exams: { id: number; name: string }[] };
}

export interface GradeScaleRow {
  id: number;
  grade_letter: string;
  grade_point: number;
  min_percentage: number;
  max_percentage: number;
  status: string;
}

export interface GradesData {
  scales: GradeScaleRow[];
}

export interface ScheduleRow {
  id: number;
  exam_id: number;
  exam_name?: string | null;
  exam_type?: string | null;
  date: string;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  invigilator_id: number | null;
}

export interface SchedulesData {
  items: ScheduleRow[];
}

export interface PublicationRow {
  id: number;
  academic_year: string;
  semester: string | null;
  published_by: number | null;
  published_at: string;
  status: string;
}

export interface PublicationsData {
  items: PublicationRow[];
}
