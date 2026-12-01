import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AboutUniversitySection } from './components/AboutUniversitySection';
import { AcademicPartnersSection } from './components/AcademicPartnersSection';
import { AdmissionProcessSection } from './components/AdmissionProcessSection';
import { ApproachSection } from './components/ApproachSection';
import { BannerSection } from './components/BannerSection';
import { BenefitsEnrollingSection } from './components/BenefitsEnrollingSection';
import { ContactCtaSection } from './components/ContactCtaSection';
import { DistanceApproachSection } from './components/DistanceApproachSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HiringPartnersSection } from './components/HiringPartnersSection';
import { LeadModal, type ModalSource } from './components/LeadModal';
import { Navbar } from './components/Navbar';
import { ProgramsSection } from './components/ProgramsSection';
import { RankingSection } from './components/RankingSection';
import { SampleCertificateSection } from './components/SampleCertificateSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { WorkforceNeedsSection } from './components/WorkforceNeedsSection';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogListPage } from './pages/BlogListPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { applyDefaultSiteSeo } from './utils/seo';

function HomeLandingPage({
  onOpenModal,
}: {
  onOpenModal: (source: ModalSource, course?: string) => void;
}) {
  useEffect(() => {
    applyDefaultSiteSeo();
  }, []);

  return (
    <div className="theme-uu font-poppins min-h-screen bg-white text-gray-900">
      <Navbar onOpenModal={onOpenModal} />
      <main>
        <BannerSection />
        <RankingSection />
        <ProgramsSection onOpenModal={onOpenModal} />
        <AboutUniversitySection onOpenModal={onOpenModal} />
        <DistanceApproachSection />
        <BenefitsEnrollingSection onOpenModal={onOpenModal} />
        <ApproachSection />
        <WorkforceNeedsSection />
        <AcademicPartnersSection />
        <WhyChooseSection />
        <SampleCertificateSection onOpenModal={onOpenModal} />
        <HiringPartnersSection />
        <AdmissionProcessSection />
        <FaqSection />
        <ContactCtaSection onOpenModal={onOpenModal} />
      </main>
      <Footer onOpenModal={onOpenModal} />
    </div>
  );
}

function NotFoundPage({
  onOpenModal,
}: {
  onOpenModal: (source: ModalSource, course?: string) => void;
}) {
  useEffect(() => {
    applyDefaultSiteSeo({
      title: 'Page Not Found | Online Uttaranchal University',
      description: 'The requested page could not be found on Online Uttaranchal University.',
      noindex: true,
    });
  }, []);

  return (
    <div className="theme-uu font-poppins min-h-screen flex flex-col bg-[#f8f9fb] text-gray-900">
      <Navbar onOpenModal={onOpenModal} />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl p-8 text-center shadow-xs space-y-4">
          <p className="text-sm font-bold uppercase tracking-wider text-[#c9001a]">404 Error</p>
          <h1 className="text-2xl font-bold text-gray-900">Page Not Found</h1>
          <p className="text-sm text-gray-600">
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors"
            >
              Go to Homepage
            </Link>
            <Link
              to="/blogs/"
              className="px-5 py-2.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold transition-colors"
            >
              Browse Blogs
            </Link>
          </div>
        </div>
      </main>
      <Footer onOpenModal={onOpenModal} />
    </div>
  );
}

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<ModalSource>('applyModal');
  const [preselectedCourse, setPreselectedCourse] = useState<string | undefined>(undefined);

  const handleOpenModal = (source: ModalSource, course?: string) => {
    setModalSource(source);
    setPreselectedCourse(course);
    setModalOpen(true);
  };

  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeLandingPage onOpenModal={handleOpenModal} />} />
            <Route
              path="/programs/:programSlug"
              element={<ProgramDetailPage onOpenModal={handleOpenModal} />}
            />
            <Route
              path="/programs/:programSlug/"
              element={<ProgramDetailPage onOpenModal={handleOpenModal} />}
            />
            <Route path="/blogs" element={<BlogListPage onOpenModal={handleOpenModal} />} />
            <Route path="/blogs/" element={<BlogListPage onOpenModal={handleOpenModal} />} />
            <Route
              path="/blogs/category/:categorySlug"
              element={<BlogListPage onOpenModal={handleOpenModal} />}
            />
            <Route
              path="/blogs/category/:categorySlug/"
              element={<BlogListPage onOpenModal={handleOpenModal} />}
            />
            <Route path="/blogs/:slug" element={<BlogDetailPage onOpenModal={handleOpenModal} />} />
            <Route path="/blogs/:slug/" element={<BlogDetailPage onOpenModal={handleOpenModal} />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/login/" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage onOpenModal={handleOpenModal} />} />
          </Routes>
          <LeadModal
            isOpen={modalOpen}
            sourceEvent={modalSource}
            preselectedCourse={preselectedCourse}
            onClose={() => setModalOpen(false)}
          />
        </BrowserRouter>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
