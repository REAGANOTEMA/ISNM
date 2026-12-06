import { apiGet } from '@/services/api/client';
import type { DashboardGroup, DashboardOverview, ModuleDetail } from '@/types/dashboard';

export const dashboardApi = {
  getOverview: (signal?: AbortSignal) => apiGet<DashboardOverview>('/dashboard/overview', signal),

  getModules: (signal?: AbortSignal) =>
    apiGet<{ role: string; roleTitle: string; isStudent: boolean; groups: DashboardGroup[] }>(
      '/dashboard/modules',
      signal,
    ),

  getModule: (params: { key: string; title: string; route: string }, signal?: AbortSignal) => {
    const query = new URLSearchParams({
      key: params.key,
      title: params.title,
      route: params.route,
    });
    return apiGet<{ module: ModuleDetail }>(`/dashboard/module?${query.toString()}`, signal).then(
      (data) => data.module,
    );
  },
};
