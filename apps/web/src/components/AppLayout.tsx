import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Compass,
  HeartHandshake,
  Landmark,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Settings,
  Shield,
  Sparkles,
  Stethoscope,
  Trophy,
  Users,
  X,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { formatGameClock, formatGameNaira, levelProgress } from '@cmul/shared';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { useRealtimeStore } from '../store/realtime';
import { Logo, LogoMark } from './Logo';
import { Avatar } from './Avatar';
import { SafetyBar } from './ui';
import { Button } from './Button';
import { LoadingScreen } from './LoadingScreen';
import { ToastViewport } from './ToastViewport';
import { cn } from '../lib/cn';
import { MODE_SHORT } from '../lib/labels';
import { useLocalPortrait } from '../hooks/useLocalPortrait';

const nav = [
  { to: '/play', label: 'Campus map', icon: Map, show: () => true },
  { to: '/student', label: 'Student desk', icon: BookOpen, show: (mode?: string) => mode === 'student' },
  { to: '/journeys', label: 'Wayfinding', icon: Compass, show: () => true },
  { to: '/shifts', label: 'Shifts', icon: Stethoscope, show: (mode?: string) => mode === 'practitioner' || mode === 'student' },
  { to: '/social', label: 'Campus social', icon: Users, show: () => true },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, show: () => true },
  { to: '/guide', label: 'Where do I go?', icon: HeartHandshake, show: () => true },
  { to: '/medilag', label: 'Medilag story', icon: Landmark, show: () => true },
  { to: '/achievements', label: 'Quests & badges', icon: Sparkles, show: () => true },
  { to: '/settings', label: 'Profile & settings', icon: Settings, show: () => true },
];

export function AppLayout() {
  const { user, accessToken, logout } = useAuthStore();
  const portrait = useLocalPortrait(user?.id);
  const { profile, loadAll, loading, loaded, needsOnboarding, error } = useGameStore();
  const { connect, disconnect, connected, online } = useRealtimeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
      return;
    }
    void loadAll();
  }, [user, loadAll, navigate, location.pathname]);

  useEffect(() => {
    if (!loaded || !profile || !accessToken) return;
    connect(accessToken);
    return () => {
      // Keep the socket alive while navigating between authenticated pages.
    };
  }, [loaded, profile?.userId, accessToken, connect]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (loaded && needsOnboarding) navigate('/onboarding', { replace: true });
  }, [loaded, needsOnboarding, navigate]);

  const progress = useMemo(() => levelProgress(profile?.xp ?? 0), [profile?.xp]);

  if (!user) return null;
  if (!loaded && loading) return <LoadingScreen label="Opening campus…" />;
  if (!loaded && error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <LogoMark size={60} />
        <p className="max-w-md text-center text-sm text-ink/70">{error}</p>
        <Button onClick={() => loadAll(true)}>Retry connection</Button>
      </div>
    );
  }
  if (!profile) return <LoadingScreen label="Finding your character…" />;

  const items = nav.filter((item) => item.show(profile.mode));
  const adminItems = [
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin control room', icon: Shield }] : []),
    ...(user.role === 'content_editor' || user.role === 'moderator'
      ? [{ to: '/admin', label: 'Content backoffice', icon: LayoutDashboard }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-cream">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SafetyBar compact />
      <div className="mx-auto flex min-h-[calc(100vh-34px)] w-full max-w-[1700px]">
        {/* Desktop rail */}
        <aside className="sticky top-3 my-3 ml-3 hidden h-[calc(100vh-1.5rem)] w-[250px] shrink-0 flex-col overflow-hidden rounded-[30px] border border-ink/10 bg-white shadow-[0_24px_70px_rgba(11,61,46,.10)] lg:flex">
          <div className="border-b border-ink/10 px-4 py-4">
            <Link to="/play" aria-label="CMUL Life home">
              <Logo />
            </Link>
          </div>
          <div className="border-b border-ink/10 bg-[#F4F9F0] p-3 text-ink">
            <div className="flex items-center gap-2.5">
              <Avatar avatar={profile.avatar} portrait={portrait} size={42} online={connected} frame />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{profile.displayName}</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-forest">
                  Lv {profile.level} · {MODE_SHORT[profile.mode]}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider">
              <span>{formatGameNaira(profile.money)}</span>
              <span>🔥 {profile.streakCount}d</span>
            </div>
          </div>
          <nav className="no-scrollbar flex-1 overflow-y-auto p-2" aria-label="Main navigation">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cn('nav-link', isActive && 'nav-link-active')}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
            {adminItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cn('nav-link mt-1 border-t border-ink/10 pt-3', isActive && 'nav-link-active')}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-ink/10 p-3">
            <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span>XP {profile.xp}</span>
              <span className="text-ink/45">Lv {progress.level}</span>
            </div>
            <div className="h-2 border border-ink bg-cream">
              <div className="h-full bg-lime" style={{ width: `${progress.percent}%` }} />
            </div>
            <button
              className="mt-3 flex w-full items-center justify-between border border-ink/20 px-2 py-1.5 text-[11px] font-semibold text-ink/60 hover:border-ink hover:bg-cream hover:text-ink"
              onClick={() => {
                logout();
                disconnect();
                navigate('/login');
              }}
            >
              <span>Sign out</span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-ink/10 bg-white/95 px-3 py-2 backdrop-blur-xl lg:hidden">
            <Link to="/play" aria-label="CMUL Life home">
              <Logo compact />
            </Link>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 border border-ink/20 bg-cream px-2 py-1 font-mono text-[10px] font-semibold xs:flex">
                {connected ? <Wifi className="h-3 w-3 text-forest" /> : <WifiOff className="h-3 w-3 text-danger" />}
                {online}
              </div>
              <div className="border-2 border-ink bg-lime px-2 py-1 text-right">
                <p className="font-display text-[11px] leading-none">{formatGameNaira(profile.money)}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-wider">
                  {profile.clock.hour.toString().padStart(2, '0')}:
                  {profile.clock.minute.toString().padStart(2, '0')} · D{profile.clock.day}
                </p>
              </div>
              <button
                onClick={() => setMobileOpen((value) => !value)}
                className="rounded-2xl bg-[#D9B8FF] p-2 text-[#07151D] shadow-lg"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </header>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 top-[105px] z-50 overflow-y-auto border-t-2 border-ink bg-paper p-3 lg:hidden">
              <div className="mb-3 flex items-center gap-3 border border-ink/10 bg-[#F4F9F0] p-3 text-ink">
                <Avatar avatar={profile.avatar} portrait={portrait} size={48} online={connected} frame />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{profile.displayName}</p>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-lime">
                    Lv {profile.level} · {MODE_SHORT[profile.mode]} · 🔥 {profile.streakCount}
                  </p>
                  <p className="mt-1 text-[10px] text-ink/50">{formatGameClock(profile.clock)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn('flex items-center gap-2 border-2 border-ink p-3 text-sm font-semibold', isActive ? 'bg-lime' : 'bg-paper')
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
                {adminItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="col-span-2 flex items-center gap-2 border border-ink/10 bg-[#F4F9F0] p-3 text-sm font-semibold text-ink"
                  >
                    <item.icon className="h-4 w-4 text-lime" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <Button
                variant="ghost"
                className="mt-4 w-full border-2 border-ink"
                onClick={() => {
                  logout();
                  disconnect();
                  navigate('/login');
                }}
                iconRight={<LogOut className="h-4 w-4" />}
              >
                Sign out
              </Button>
            </div>
          )}

          <main id="main" className="min-h-[calc(100vh-160px)]">
            <Outlet />
          </main>

          <footer className="border-t border-ink/10 bg-white px-4 py-5 text-ink">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <LogoMark size={30} />
                <p className="mt-2 max-w-md text-[11px] leading-relaxed text-ink/55">
                  CMUL Life is an independent educational project, not endorsed by CMUL or LUTH. All patients, fees,
                  routes, rotas and timetables are sample content. Game Naira is fictional and cannot be withdrawn.
                </p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-ink/65">
                <Link to="/medilag" className="hover:text-lime">Medilag story</Link>
                <Link to="/guide" className="hover:text-lime">Wayfinding guide</Link>
                <Link to="/privacy" className="hover:text-lime">Privacy</Link>
                <Link to="/terms" className="hover:text-lime">Terms</Link>
                <a href="https://www.who.int/emergencies" target="_blank" rel="noreferrer" className="hover:text-lime">
                  Emergency guidance ↗
                </a>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="safe-bottom fixed bottom-3 left-1/2 z-40 grid w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 grid-cols-5 gap-1 rounded-[26px] border border-ink/10 bg-white/95 p-1.5 shadow-[0_20px_50px_rgba(11,61,46,.16)] backdrop-blur-xl lg:hidden" aria-label="Quick navigation">
        {[
          { to: '/play', label: 'Map', icon: Map },
          { to: profile.mode === 'student' ? '/student' : '/journeys', label: profile.mode === 'student' ? 'Study' : 'Journeys', icon: BookOpen },
          { to: '/journeys', label: 'Routes', icon: Compass },
          { to: '/social', label: 'Social', icon: Users },
          { to: '/settings', label: 'You', icon: Activity },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 rounded-[18px] px-1 py-2 text-[9px] font-semibold',
                isActive ? 'bg-[#B8F26B] text-[#07151D]' : 'text-ink/50 hover:text-ink',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="h-20 lg:hidden" />
      <ToastViewport />
    </div>
  );
}
