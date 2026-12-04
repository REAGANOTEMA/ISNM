import { useHomeContent } from '@/hooks/useHomeContent';
import { Hero } from '@/components/home/Hero';
import { StatsSection } from '@/components/home/StatsSection';
import { ProgramsSection } from '@/components/home/ProgramsSection';
import { AboutSection } from '@/components/home/AboutSection';
import { WhySection } from '@/components/home/WhySection';
import { FacilitiesSection } from '@/components/home/FacilitiesSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { UpdatesSection } from '@/components/home/UpdatesSection';
import { CtaSection } from '@/components/home/CtaSection';

export default function HomePage() {
  const { data, isLoading, isError } = useHomeContent();

  return (
    <>
      <Hero />
      {isError ? (
        <p className="data-notice" role="status">
          Live content is temporarily unavailable. Static institutional information is shown below.
        </p>
      ) : null}
      <StatsSection stats={data?.stats} loading={isLoading} />
      <ProgramsSection />
      <AboutSection />
      <WhySection />
      <FacilitiesSection />
      <TestimonialsSection items={data?.testimonials} loading={isLoading} />
      <UpdatesSection events={data?.events} news={data?.news} loading={isLoading} />
      <CtaSection />
    </>
  );
}
