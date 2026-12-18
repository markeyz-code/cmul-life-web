import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { LoadingScreen } from './LoadingScreen';

export function RequireAuth() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const { profile, loaded, loading, needsOnboarding } = useGameStore();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!loaded && loading) return <LoadingScreen />;
  if (loaded && needsOnboarding) return <Navigate to="/onboarding" replace />;
  if (!profile) return <LoadingScreen label="Loading your character…" />;
  return <Outlet />;
}

export function RequireAdmin() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role === 'player') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-display text-2xl uppercase">Staff door only</p>
        <p className="max-w-md text-sm text-ink/60">
          Your account does not have an admin, content editor or moderator role. Sign in with a seeded staff account
          to open the backoffice.
        </p>
      </div>
    );
  }
  return <Outlet />;
}
