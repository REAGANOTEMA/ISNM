import { useHomeContent } from '@/hooks/useHomeContent';
import { useAnnouncements } from '@/hooks/useSiteData';
import { truncate } from '@/utils/format';
import type { HomeNewsItem } from '@/types/content';
import { Hero } from '@/components/home/Hero';
import { StatsSection } from '@/components/home/StatsSection';
import { ProgramsSection } from '@/components/home/ProgramsSection';
import { AboutSection } from '@/components/home/AboutSection';
import { WhySection } from '@/components/home/WhySection';
import { FacilitiesSection } from '@/components/home/FacilitiesSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { UpdatesSection } from '@/components/home/UpdatesSection';
import { CtaSection } from '@/components/home/CtaSection';
import { GalleryPreviewSection } from '@/components/home/GalleryPreviewSection';
import { PartnerStrip } from '@/components/common/PartnerStrip';
import { ImageShowcase } from '@/components/common/ImageShowcase';

export default function HomePage() {
  const { data, isLoading } = useHomeContent();
  const announcements = useAnnouncements();

  const announcementFeed: HomeNewsItem[] = (announcements.data ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    slug: null,
    excerpt: truncate(item.body, 180),
    featuredImage: null,
    authorName: null,
    publishedAt: item.publishedAt,
    source: 'website',
  }));

  const news = data?.news && data.news.length > 0 ? data.news : announcementFeed;

  return (
    <>
      <Hero />
      <StatsSection stats={data?.stats} loading={isLoading} />
      <ProgramsSection />
      <AboutSection />
      <WhySection />
      <FacilitiesSection />
      <GalleryPreviewSection />
      <PartnerStrip />
      <TestimonialsSection items={data?.testimonials} loading={isLoading} />
      <UpdatesSection events={data?.events} news={news} loading={isLoading} />
      <ImageShowcase title="A Living Campus Story" subtitle="From classrooms to graduation day, every image reflects the ISNM journey." limit={12} cinematic />
      <CtaSection />
    </>
  );
}
