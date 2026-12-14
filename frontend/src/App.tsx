import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { PageLoader } from '@/components/common/PageLoader';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { AuthProvider } from '@/context/AuthContext';
import { RequireAuth } from '@/components/auth/RequireAuth';

const HomePage = lazy(() => import('@/pages/home/HomePage'));
const AboutPage = lazy(() => import('@/pages/about/AboutPage'));
const HistoryPage = lazy(() => import('@/pages/history/HistoryPage'));
const ProgramsPage = lazy(() => import('@/pages/programs/ProgramsPage'));
const AdmissionsPage = lazy(() => import('@/pages/admissions/AdmissionsPage'));
const ApplyPage = lazy(() => import('@/pages/apply/ApplyPage'));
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
const InstallPage = lazy(() => import('@/pages/install/InstallPage'));
const FaqPage = lazy(() => import('@/pages/faq/FaqPage'));
const PrivacyPage = lazy(() => import('@/pages/legal/PrivacyPage'));
const CookiesPage = lazy(() => import('@/pages/legal/CookiesPage'));
const TermsPage = lazy(() => import('@/pages/legal/TermsPage'));
const AccessibilityPage = lazy(() => import('@/pages/legal/AccessibilityPage'));
const DisclaimerPage = lazy(() => import('@/pages/legal/DisclaimerPage'));
const NotFoundPage = lazy(() => import('@/pages/not-found/NotFoundPage'));

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const ModulePage = lazy(() => import('@/pages/dashboard/ModulePage'));
const DashboardLayout = lazy(() =>
  import('@/components/dashboard/DashboardLayout').then((m) => ({ default: m.DashboardLayout })),
);

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoader label="Preparing ISNM" />}>
        <Routes>
          <Route path="login" element={<LoginPage />} />

          <Route element={<RequireAuth />}>
            <Route path="dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="modules/:key" element={<ModulePage />} />
            </Route>
          </Route>

          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
            <Route path="apply" element={<ApplyPage />} />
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
        <Route path="install" element={<InstallPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="cookies" element={<CookiesPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="accessibility" element={<AccessibilityPage />} />
        <Route path="disclaimer" element={<DisclaimerPage />} />
        <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
      <InstallPrompt />
    </AuthProvider>
  );
}
