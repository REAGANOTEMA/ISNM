import { apiGet, apiPost } from '@/services/api/client';
import type {
  Announcement,
  EventsListResponse,
  Faq,
  HomeContent,
  HomeEventItem,
  HomeNewsItem,
  HomeTestimonial,
  NewsListResponse,
  PageMeta,
  Program,
  SocialLink,
} from '@/types/content';

export const publicApi = {
  getHome: (signal?: AbortSignal) => apiGet<HomeContent>('/public/home', signal),
  getPrograms: async (signal?: AbortSignal): Promise<Program[]> =>
    (await apiGet<{ programs: Program[] }>('/public/programs', signal)).programs,
  getNews: async (signal?: AbortSignal): Promise<HomeNewsItem[]> =>
    (await apiGet<NewsListResponse>('/public/newsList', signal)).news,
  getAnnouncements: async (signal?: AbortSignal): Promise<Announcement[]> =>
    (await apiGet<{ announcements: Announcement[] }>('/public/announcements', signal)).announcements,
  getEvents: async (signal?: AbortSignal): Promise<HomeEventItem[]> =>
    (await apiGet<EventsListResponse>('/public/eventsList', signal)).events,
  getTestimonials: async (signal?: AbortSignal): Promise<HomeTestimonial[]> =>
    (await apiGet<{ testimonials: HomeTestimonial[] }>('/public/testimonialsList', signal)).testimonials,
  getFaqs: async (signal?: AbortSignal): Promise<Faq[]> =>
    (await apiGet<{ faqs: Faq[] }>('/public/faqs', signal)).faqs,
  getSocial: async (signal?: AbortSignal): Promise<SocialLink[]> =>
    (await apiGet<{ social: SocialLink[] }>('/public/social', signal)).social,
  getPage: async (slug: string, signal?: AbortSignal): Promise<PageMeta> =>
    (await apiGet<{ page: PageMeta }>(`/public/page?slug=${encodeURIComponent(slug)}`, signal)).page,
  sendContact: (payload: ContactPayload) => apiPost<{ id: number }>('/public/contact', payload),
};

export interface ContactPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website?: string;
}
