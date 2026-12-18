import { Component, lazy, Suspense, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { RequireAdmin, RequireAuth } from './components/RequireAuth';
import { AdminShell } from './components/AdminShell';
import { LoadingScreen } from './components/LoadingScreen';
import { Button } from './components/Button';
import { LogoMark } from './components/Logo';
import { useAuthStore } from './store/auth';
import { useGameStore } from './store/game';
import { useRealtimeStore } from './store/realtime';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const MapPage = lazy(() => import('./pages/MapPage'));
const StudentPage = lazy(() => import('./pages/StudentPage'));
const QuizHubPage = lazy(() => import('./pages/QuizHubPage'));
const QuizRunnerPage = lazy(() => import('./pages/QuizRunnerPage'));
const PostingsPage = lazy(() => import('./pages/PostingsPage'));
const ClerkingPage = lazy(() => import('./pages/ClerkingPage'));
const OscePage = lazy(() => import('./pages/OscePage'));
const ExamsPage = lazy(() => import('./pages/ExamsPage'));
const JourneysPage = lazy(() => import('./pages/JourneysPage'));
const JourneyGuidePage = lazy(() => import('./pages/JourneyGuidePage'));
const ShiftsPage = lazy(() => import('./pages/ShiftsPage'));
const ShiftPlayPage = lazy(() => import('./pages/ShiftPlayPage'));
const SocialPage = lazy(() => import('./pages/SocialPage'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const MedilagPage = lazy(() => import('./pages/MedilagPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminMapPage = lazy(() => import('./pages/admin/AdminMapPage'));
const AdminQuizPage = lazy(() => import('./pages/admin/AdminQuizPage'));
const AdminScenariosPage = lazy(() => import('./pages/admin/AdminScenariosPage'));
const AdminAnnouncementsPage = lazy(() => import('./pages/admin/AdminAnnouncementsPage'));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));

function SessionBridge() {
  const navigate = useNavigate();
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);
  useEffect(() => {
    const onLogout = () => {
      useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, profile: null });
      useGameStore.getState().reset();
      useRealtimeStore.getState().disconnect();
      navigate('/login', { replace: true });
    };
    const onSession = () => syncFromStorage();
    window.addEventListener('cmul:logout', onLogout);
    window.addEventListener('cmul:session', onSession);
    return () => {
      window.removeEventListener('cmul:logout', onLogout);
      window.removeEventListener('cmul:session', onSession);
    };
  }, [navigate, syncFromStorage]);
  return null;
}

function AdminIndex() {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'content_editor') return <Navigate to="/admin/map" replace />;
  if (role === 'moderator') return <Navigate to="/admin/reports" replace />;
  return <AdminDashboard />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="fixed bottom-16 left-1/2 z-[95] -translate-x-1/2 border-2 border-ink bg-sun px-4 py-2 text-center text-xs font-bold shadow-brut lg:bottom-4">
      You are offline. Cached pages still open; progress and multiplayer need a connection.
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CMUL Life UI error', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
          <LogoMark size={60} />
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink/40">Unexpected campus event</p>
          <h1 className="h2">This route hit a pothole.</h1>
          <p className="max-w-md text-sm text-ink/55">{this.state.error.message || 'The interface encountered an error.'}</p>
          <div className="flex gap-2">
            <Button variant="dark" onClick={() => window.location.assign('/')}>Back to start</Button>
            <Button variant="sun" onClick={() => window.location.reload()}>Reload</Button>
          </div>
          <p className="max-w-md text-[10px] text-ink/35">If this keeps happening, clear cached site data or contact the operator. This game is not medical advice.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <SessionBridge />
      <OfflineBanner />
      <Suspense fallback={<LoadingScreen label="Loading interface…" />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/medilag" element={<MedilagPage />} />

          <Route element={<AppLayout />}>
            <Route element={<RequireAuth />}>
              <Route path="/play" element={<MapPage />} />
              <Route path="/student" element={<StudentPage />} />
              <Route path="/student/osce" element={<OscePage />} />
              <Route path="/student/exams" element={<ExamsPage />} />
              <Route path="/student/clerking/:caseId" element={<ClerkingPage />} />
              <Route path="/postings" element={<PostingsPage />} />
              <Route path="/quiz" element={<QuizHubPage />} />
              <Route path="/quiz/play/:attemptId" element={<QuizRunnerPage />} />
              <Route path="/journeys" element={<JourneysPage />} />
              <Route path="/journeys/:scenarioId/guide" element={<JourneyGuidePage />} />
              <Route path="/shifts" element={<ShiftsPage />} />
              <Route path="/shifts/:scenarioId" element={<ShiftPlayPage />} />
              <Route path="/social" element={<SocialPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="/admin" element={<RequireAdmin />}>
            <Route element={<AdminShell />}>
              <Route index element={<AdminIndex />} />
              <Route path="map" element={<AdminMapPage />} />
              <Route path="quiz" element={<AdminQuizPage />} />
              <Route path="scenarios" element={<AdminScenariosPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
              <Route path="events" element={<AdminEventsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
