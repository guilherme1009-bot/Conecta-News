import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { ProtectedRoute, JournalistLayout } from '@/layouts/JournalistLayout';
import { EditorLayout } from '@/layouts/EditorLayout';
import { PublicLayout } from '@/layouts/PublicLayout';

// Public pages
import { HomePage } from '@/pages/HomePage';
import { LatestNewsPage } from '@/pages/LatestNewsPage';
import { CategoryPage } from '@/pages/CategoryPage';
import { ArticlePage } from '@/pages/ArticlePage';
import { SearchPage } from '@/pages/SearchPage';
import { AuthorPage } from '@/pages/AuthorPage';
import { VideosPage } from '@/pages/VideosPage';
import { ContactPage } from '@/pages/ContactPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import {
  AboutPage,
  EditorialPolicyPage,
  PrivacyPolicyPage,
  TermsPage,
  CorrectionPage,
} from '@/pages/InstitutionalPages';
import { JournalistLoginPage, EditorLoginPage } from '@/pages/AuthPages';
import { JournalistSignupPage, WaitingApprovalPage } from '@/pages/JournalistSignupPage';

// Journalist pages
import { JournalistDashboard } from '@/pages/journalist/JournalistDashboard';
import { MyNewsPage } from '@/pages/journalist/MyNewsPage';
import { ArticleEditorPage } from '@/pages/journalist/ArticleEditorPage';
import { JournalistProfilePage, JournalistNotificationsPage } from '@/pages/journalist/JournalistProfilePage';

// Editor pages
import { EditorDashboard } from '@/pages/editor/EditorDashboard';
import { PitchesPage } from '@/pages/editor/PitchesPage';
import { ReviewPage } from '@/pages/editor/ReviewPage';
import { ManageNewsPage } from '@/pages/editor/ManageNewsPage';
import { SchedulingPage } from '@/pages/editor/SchedulingPage';
import { ManageJournalistsPage } from '@/pages/editor/ManageJournalistsPage';
import { CategoriesPage } from '@/pages/editor/CategoriesPage';
import { MediaLibraryPage } from '@/pages/editor/MediaLibraryPage';
import { UsersPage } from '@/pages/editor/UsersPage';
import { SettingsPage } from '@/pages/editor/SettingsPage';
import { AuditPage } from '@/pages/editor/AuditPage';
import { AccessLogsPage } from '@/pages/editor/AccessLogsPage';
import { AdsDashboardPage } from '@/pages/editor/ads/AdsDashboardPage';
import { AdsAdvertisersPage } from '@/pages/editor/ads/AdsAdvertisersPage';
import { AdsCampaignsPage } from '@/pages/editor/ads/AdsCampaignsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/ultimas" element={<LatestNewsPage />} />
            <Route path="/editoria/:slug" element={<CategoryPage />} />
            <Route path="/noticia/:slug" element={<ArticlePage />} />
            <Route path="/busca" element={<SearchPage />} />
            <Route path="/autor/:slug" element={<AuthorPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/sobre" element={<AboutPage />} />
            <Route path="/contato" element={<ContactPage />} />
            <Route path="/politica-editorial" element={<EditorialPolicyPage />} />
            <Route path="/politica-de-privacidade" element={<PrivacyPolicyPage />} />
            <Route path="/termos-de-uso" element={<TermsPage />} />
            <Route path="/correcao-de-noticias" element={<CorrectionPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth */}
          <Route path="/jornalista/entrar" element={<JournalistLoginPage />} />
          <Route path="/jornalista/cadastro" element={<JournalistSignupPage />} />
          <Route path="/jornalista/aguardando-aprovacao" element={<WaitingApprovalPage />} />
          <Route path="/redacao/entrar" element={<EditorLoginPage />} />

          {/* Journalist area */}
          <Route element={<ProtectedRoute />}>
            <Route element={<JournalistLayout />}>
              <Route path="/jornalista/painel" element={<JournalistDashboard />} />
              <Route path="/jornalista/noticias" element={<MyNewsPage />} />
              <Route path="/jornalista/noticias/nova" element={<ArticleEditorPage />} />
              <Route path="/jornalista/noticias/:id/editar" element={<ArticleEditorPage />} />
              <Route path="/jornalista/perfil" element={<JournalistProfilePage />} />
              <Route path="/jornalista/notificacoes" element={<JournalistNotificationsPage />} />
            </Route>
          </Route>

          {/* Editorial area */}
          <Route element={<ProtectedRoute minRole="editor" requireEditor />}>
            <Route element={<EditorLayout />}>
              <Route path="/redacao" element={<EditorDashboard />} />
              <Route path="/redacao/pautas" element={<PitchesPage />} />
              <Route path="/redacao/revisao" element={<ReviewPage />} />
              <Route path="/redacao/noticias" element={<ManageNewsPage />} />
              <Route path="/redacao/agendamentos" element={<SchedulingPage />} />
              <Route path="/redacao/jornalistas" element={<ManageJournalistsPage />} />
              <Route path="/redacao/editorias" element={<CategoriesPage />} />
              <Route path="/redacao/midias" element={<MediaLibraryPage />} />
              <Route path="/redacao/ads" element={<AdsDashboardPage />} />
              <Route path="/redacao/ads/anunciantes" element={<AdsAdvertisersPage />} />
              <Route path="/redacao/ads/campanhas" element={<AdsCampaignsPage />} />
              <Route path="/redacao/usuarios" element={<UsersPage />} />
              <Route path="/redacao/configuracoes" element={<SettingsPage />} />
              <Route path="/redacao/auditoria" element={<AuditPage />} />
              <Route path="/redacao/acessos" element={<AccessLogsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
