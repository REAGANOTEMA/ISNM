import { apiGet, apiPost } from '@/services/api/client';

export interface AuthMe {
  user: {
    id: number | null;
    full_name: string;
    email: string;
    role: string;
    type: string;
    position?: string;
    department?: string;
  };
  role: string;
  permissions: Record<string, boolean>;
}

export const authApi = {
  me: (signal?: AbortSignal) => apiGet<AuthMe>('/auth/me', signal),
  login: (email: string, password: string, type: 'staff' | 'student') =>
    apiPost<{ user: unknown; token: string }>('/auth/login', { email, password, type }),
  logout: () => apiPost<null>('/auth/logout', {}),
  csrf: () => apiGet<{ csrf_token: string }>('/auth/csrf'),
};
