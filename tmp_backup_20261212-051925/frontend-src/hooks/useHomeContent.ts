import { useQuery } from '@tanstack/react-query';
import { publicApi } from '@/services/api/public';

export function useHomeContent() {
  return useQuery({
    queryKey: ['public', 'home'],
    queryFn: ({ signal }) => publicApi.getHome(signal),
    staleTime: 60 * 1000,
  });
}
