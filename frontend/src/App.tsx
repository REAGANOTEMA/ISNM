import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { PageLoader } from '@/components/common/PageLoader';

const HomePage = lazy(() => import('@/pages/home/HomePage'));
const AboutPage = lazy(() => import('@/pages/about/AboutPage'));
const HistoryPage = lazy(() => import('@/pages/history/HistoryPage'));
const ProgramsPage = lazy(() => import('@/pages/programs/ProgramsPage'));
const AdmissionsPage = lazy(() => import('@/pages/admissions/AdmissionsPage'));
const NewsPage = lazy(() => import('@/pages/news/NewsPage'));
const EventsPage = lazy(() => import('@/pages/events/EventsPage'));
const GalleryPage = lazy(() => import('@/pages/gallery/GalleryPage'));
const FacilitiesPage = lazy(() => import('@/pages/facilities/FacilitiesPage'));
const StudentLifePage = lazy(() => import('@/pages/student-life/StudentLifePage'));
const ClinicalTrainingPage = lazy(() => import('@/pages/clinical-training/ClinicalTrainingPage'));
const PartnershipsPage = lazy(() => import('@/pages/partnerships/PartnershipsPage'));
const ResourcesPage = lazy(() => import('@/pages/resources/ResourcesPage'));
const ContactPage = lazy(() => import('@/pages/contact/ContactPage'));
const DonatePage = lazy(() => import('@/pages/donate/DonatePage'));
const VolunteerPage = lazy(() => import('@/pages/volunteer/VolunteerPage'));
const PortalPage = lazy(() => import('@/pages/portal/PortalPage'));
const OrganogramPage = lazy(() => import('@/pages/organogram/OrganogramPage'));
const SystemsHomePage = lazy(() => import('@/pages/systems/SystemsHomePage'));
const NotFoundPage = lazy(() => import('@/pages/not-found/NotFoundPage'));

export default function App() {
  return (
    <Suspense fallback={<PageLoader label="Preparing ISNM" />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="programs" element={<ProgramsPage />} />
          <Route path="admissions" element={<AdmissionsPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="facilities" element={<FacilitiesPage />} />
          <Route path="student-life" element={<StudentLifePage />} />
          <Route path="clinical-training" element={<ClinicalTrainingPage />} />
          <Route path="partnerships" element={<PartnershipsPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="donate" element={<DonatePage />} />
          <Route path="volunteer" element={<VolunteerPage />} />
          <Route path="portal" element={<PortalPage />} />
          <Route path="organogram" element={<OrganogramPage />} />
          <Route path="systems" element={<SystemsHomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
