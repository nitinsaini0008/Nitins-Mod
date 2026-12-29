import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { DownloadsPage } from '@/pages/DownloadsPage';
import { CategoryPage } from '@/pages/CategoryPage';
import { AppDetailPage } from '@/pages/AppDetailPage';
import { RequestPage } from '@/pages/RequestPage';
import { ContactPage } from '@/pages/ContactPage';
import { ReportPage } from '@/pages/ReportPage';
import { AboutPage } from '@/pages/AboutPage';
// Public visitors start on Home; owner sign-in lives only at /admin.
import { AdminPage } from '@/pages/AdminPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { CloudStoragePage } from '@/pages/CloudStoragePage';
import { PortalPage } from '@/pages/PortalPage';
import { PrivacyPage, TermsPage, DisclaimerPage, CopyrightPage } from '@/pages/LegalPages';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route index element={<PortalPage />} />
              <Route path="/downloads" element={<DownloadsPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/apps/:slug" element={<AppDetailPage />} />
              <Route path="/request" element={<RequestPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/signin" element={<Navigate to="/" replace />} />
              <Route path="/cloud-storage" element={<CloudStoragePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/copyright" element={<CopyrightPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
