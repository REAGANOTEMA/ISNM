export interface HomeStats {
  students: number;
  staff: number;
  programs: number;
  practicum: number;
  years: number;
  graduates: number;
}

export interface HomeNewsItem {
  id: number;
  title: string;
  slug: string | null;
  excerpt: string | null;
  featuredImage: string | null;
  authorName: string | null;
  publishedAt: string | null;
  source: 'director' | 'website';
}

export interface HomeEventItem {
  id: number;
  title: string;
  slug: string | null;
  description: string | null;
  shortDescription: string | null;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  eventType: string | null;
  imageUrl: string | null;
  registrationUrl: string | null;
}

export interface HomeTestimonial {
  id: number;
  name: string;
  title: string | null;
  role: string | null;
  content: string;
  rating: number | null;
  image: string | null;
}

export interface HomeContent {
  stats: HomeStats;
  news: HomeNewsItem[];
  events: HomeEventItem[];
  testimonials: HomeTestimonial[];
  generatedAt: string;
}

export interface Program {
  id: number;
  code: string;
  name: string;
  type: string | null;
  durationYears: number | null;
  totalFee: number | null;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface PageMeta {
  slug: string;
  title: string;
  subtitle: string | null;
  heroTitle: string | null;
  heroSubtitle: string | null;
  heroImage: string | null;
}

export interface NewsListResponse {
  news: HomeNewsItem[];
}

export interface EventsListResponse {
  events: HomeEventItem[];
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  priority: string | null;
  publishedAt: string | null;
}
