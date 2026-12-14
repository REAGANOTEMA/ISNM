export interface DashboardUser {
  id: number | null;
  full_name: string;
  email: string;
  role: string;
  type: string;
  position: string;
  department: string;
}

export interface DashboardModule {
  title: string;
  key: string;
  route: string;
  href: string;
}

export interface DashboardGroup {
  title: string;
  icon: string;
  children: DashboardModule[];
}

export interface DashboardStat {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'navy' | 'blue' | 'green' | 'gold' | 'red' | 'warning';
  icon?: string;
}

export interface DashboardAnnouncement {
  id: number;
  title: string;
  body: string;
  priority: string;
  publishedAt: string;
}

export interface DashboardActivity {
  title: string;
  body: string;
  date: string;
  read: boolean;
}

export interface DashboardChart {
  labels: string[];
  values: number[];
}

export interface AnalyticsSeries {
  name: string;
  values: number[];
  color?: string;
}

export interface AnalyticsChart {
  title: string;
  type: 'area' | 'line' | 'bar' | 'pie' | 'donut' | 'radar' | 'stacked-bar' | 'horizontal-bar';
  labels: string[];
  series: AnalyticsSeries[];
  horizontal?: boolean;
}

export interface AnalyticsKpi {
  label: string;
  value: number | string;
  hint?: string;
  tone?: 'navy' | 'blue' | 'green' | 'gold' | 'red' | 'warning';
  icon?: string;
  change?: number | null;
  format?: 'number' | 'currency' | 'percent';
}

export interface AnalyticsRange {
  key: string;
  label: string;
  start: string;
  end: string;
  granularity: string;
  days: number;
}

export interface AnalyticsBreakdown {
  title: string;
  columns: { key: string; label: string }[];
  rows: Record<string, string | number | null>[];
}

export interface DashboardAnalytics {
  range: AnalyticsRange;
  kpis: AnalyticsKpi[];
  mainChart: AnalyticsChart;
  charts: AnalyticsChart[];
  breakdown: AnalyticsBreakdown;
  highlights: string[];
  notes: string[];
}

export interface DashboardWorkspace {
  domainKey: string;
  label: string;
  level: string;
  description: string;
}

export interface DashboardOverview {
  user: DashboardUser;
  roleTitle: string;
  isStudent: boolean;
  workspace?: DashboardWorkspace;
  groups: DashboardGroup[];
  stats: DashboardStat[];
  chart: DashboardChart;
  analytics?: DashboardAnalytics;
  announcements: DashboardAnnouncement[];
  notifications: number;
  activity: DashboardActivity[];
  generatedAt: string;
}

export interface ModuleColumn {
  key: string;
  label: string;
}

export interface ModuleRow {
  [key: string]: string | number | null;
}

export interface ModuleDetail {
  key: string;
  title: string;
  route: string;
  href: string;
  kind: 'table' | 'list' | 'summary' | 'info';
  columns: ModuleColumn[];
  rows: ModuleRow[];
  summary: { label: string; value: string }[];
  note: string | null;
}

export interface AuthUser {
  id: number | null;
  full_name: string;
  email: string;
  role: string;
  type: string;
  position?: string;
  department?: string;
}
