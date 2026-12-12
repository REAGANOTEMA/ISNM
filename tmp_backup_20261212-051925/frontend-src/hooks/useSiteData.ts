import { useQuery } from '@tanstack/react-query';
import { publicApi } from '@/services/api/public';

const shared = {
  retry: 1,
  refetchOnWindowFocus: false,
} as const;

export function usePrograms() {
  return useQuery({
    queryKey: ['public', 'programs'],
    queryFn: ({ signal }) => publicApi.getPrograms(signal),
    staleTime: 5 * 60 * 1000,
    ...shared,
  });
}

export function useNews() {
  return useQuery({
    queryKey: ['public', 'news'],
    queryFn: ({ signal }) => publicApi.getNews(signal),
    staleTime: 60 * 1000,
    ...shared,
  });
}

export function useAnnouncements() {
  return useQuery({
    queryKey: ['public', 'announcements'],
    queryFn: ({ signal }) => publicApi.getAnnouncements(signal),
    staleTime: 60 * 1000,
    ...shared,
  });
}

export function useEvents() {
  return useQuery({
    queryKey: ['public', 'events'],
    queryFn: ({ signal }) => publicApi.getEvents(signal),
    staleTime: 2 * 60 * 1000,
    ...shared,
  });
}

export function useTestimonials() {
  return useQuery({
    queryKey: ['public', 'testimonials'],
    queryFn: ({ signal }) => publicApi.getTestimonials(signal),
    staleTime: 5 * 60 * 1000,
    ...shared,
  });
}

export function useFaqs() {
  return useQuery({
    queryKey: ['public', 'faqs'],
    queryFn: ({ signal }) => publicApi.getFaqs(signal),
    staleTime: 5 * 60 * 1000,
    ...shared,
  });
}

export function useSocial() {
  return useQuery({
    queryKey: ['public', 'social'],
    queryFn: ({ signal }) => publicApi.getSocial(signal),
    staleTime: 10 * 60 * 1000,
    ...shared,
  });
}
