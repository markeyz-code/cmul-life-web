import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, CalendarDays, FileQuestion, Flag, LayoutDashboard, LogOut, Map, Megaphone, Route, Shield, Users, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { Logo } from './Logo';
import { SafetyBar } from './ui';
import { ROLE_LABEL } from '../lib/labels';
import { cn } from '../lib/cn';
import { ToastViewport } from './ToastViewport';

const nav = [
  { to: '/admin', label: 'Analytics', icon: BarChart3, roles: ['admin'] },
  { to: '/admin/map', label: 'Map & zones', icon: Map, roles: ['admin', 'content_editor'] },
  { to: '/admin/quiz', label: 'Quiz bank', icon: FileQuestion, roles: ['admin', 'content_editor'] },
  { to: '/admin/scenarios', label: 'Scenarios', icon: Route, roles: ['admin', 'content_editor'] },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone, roles: ['admin', 'content_editor', 'moderator'] },
  { to: '/admin/events', label: 'Seasonal events', icon: CalendarDays, roles: ['admin', 'content_editor'] },
  { to: '/admin/reports', label: 'Moderation', icon: Flag, roles: ['admin', 'moderator'] },
  { to: '/admin/users', label: 'Users', icon: Users, roles: ['admin', 'moderator'] },
];

export function AdminShell() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const items = nav.filter((item) => (item.roles as string[]).includes(user?.role ?? 'player'));

  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar compact />
      <div className="mx-auto flex min-h-[calc(100vh-34px)] max-w-[1700px]">
        <aside className="sticky top-0 hidden h-[calc(100vh-34px)] w-[250px] shrink-0 flex-col border-r border-ink/10 bg-white text-ink lg:flex">
          <div className="border-b border-ink/10 px-4 py-4">
            <Logo />
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-forest">Control room · {ROLE_LABEL[user?.role ?? 'player']}</p>
          </div>
          <nav className="flex-1 p-2">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) => cn('mb-1 flex items-center gap-2.5 border px-3 py-2 text-xs font-semibold', isActive ? 'border-transparent bg-lime text-ink' : 'border-transparent text-ink/65 hover:border-ink/10 hover:bg-[#F2F7EE] hover:text-ink')}
              >
                <item.icon className="h-4 w-4" /> {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-ink/10 p-3">
            <p className="truncate text-xs font-bold">{user?.displayName}</p>
            <p className="truncate font-mono text-[8px] uppercase text-ink/40">{user?.email}</p>
            <div className="mt-2 space-y-1">
              <Link to="/play" className="flex items-center gap-2 border border-ink/10 px-2 py-1.5 text-[10px] font-bold uppercase hover:bg-[#F2F7EE]"><ArrowLeft className="h-3 w-3" /> Campus</Link>
              <button onClick={() => { logout(); navigate('/login'); }} className="flex w-full items-center gap-2 border border-ink/10 px-2 py-1.5 text-[10px] font-bold uppercase hover:bg-[#F2F7EE]"><LogOut className="h-3 w-3" /> Sign out</button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-[33px] z-30 border-b border-ink/10 bg-white px-3 py-2 lg:hidden">
            <div className="flex items-center justify-between gap-2">
              <Logo compact />
              <div className="flex items-center gap-2">
                <span className="chip bg-lime"><Shield className="h-3 w-3" /> {ROLE_LABEL[user?.role ?? 'player']}</span>
                <Link to="/play" className="border-2 border-ink bg-cream p-1.5" aria-label="Back to campus"><LayoutDashboard className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="no-scrollbar mt-2 flex gap-1 overflow-x-auto">
              {items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/admin'} className={({ isActive }) => cn('flex shrink-0 items-center gap-1 border border-ink px-2 py-1 text-[9px] font-bold uppercase', isActive ? 'bg-lime' : 'bg-paper')}>
                  <item.icon className="h-3 w-3" /> {item.label}
                </NavLink>
              ))}
            </div>
          </header>
          <main id="main" className="p-3 sm:p-5"><Outlet /></main>
          <footer className="border-t border-ink/10 bg-white px-4 py-3 text-[9px] text-ink/50">
            CMUL Life backoffice · sample content. All navigation claims must retain a verification flag. No real patient data.
          </footer>
        </div>
      </div>
      <ToastViewport />
    </div>
  );
}
