import { apiGet } from '@/services/api/client';
import type { DashboardGroup, DashboardOverview, ModuleDetail } from '@/types/dashboard';

export interface OverviewParams {
  range?: string;
  from?: string;
  to?: string;
}

export const dashboardApi = {
  getOverview: (params?: OverviewParams, signal?: AbortSignal) => {
    const q = new URLSearchParams();
    if (params?.range) q.set('range', params.range);
    if (params?.from) q.set('from', params.from);
    if (params?.to) q.set('to', params.to);
    const suffix = q.toString() ? `?${q.toString()}` : '';
    return apiGet<DashboardOverview>(`/dashboard/overview${suffix}`, signal);
  },

  getModules: (signal?: AbortSignal) =>
    apiGet<{ role: string; roleTitle: string; isStudent: boolean; groups: DashboardGroup[] }>(
      '/dashboard/modules',
      signal,
    ),

  getModule: (key: string, signal?: AbortSignal) => {
    const query = new URLSearchParams({ key });
    return apiGet<{ module: ModuleDetail }>(`/dashboard/module?${query.toString()}`, signal).then(
      (data) => data.module,
    );
  },
};
