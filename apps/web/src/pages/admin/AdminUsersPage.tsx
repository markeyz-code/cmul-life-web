import { useEffect, useState } from 'react';
import { Ban, Search, ShieldCheck, UserCheck } from 'lucide-react';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, LoadingBlock, SectionHead } from '../../components/ui';
import { ROLE_LABEL, relativeTime } from '../../lib/labels';
import { cn } from '../../lib/cn';
import { toast } from '../../store/toast';

interface AdminUser { id: string; displayName: string; email: string | null; role: string; banned: boolean; lastSeenAt: string; createdAt: string }

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = (q = '') => {
    setLoading(true);
    api.get<AdminUser[]>(`/admin/users?q=${encodeURIComponent(q)}`).then(setUsers).catch((err) => toast('Users unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const toggleBan = async (user: AdminUser) => {
    if (!window.confirm(`${user.banned ? 'Unban' : 'Ban'} ${user.displayName}?`)) return;
    setBusy(user.id);
    try {
      await api.post(`/admin/users/${user.id}/ban`, { banned: !user.banned });
      toast(user.banned ? 'User unbanned' : 'User banned', 'success');
      load(query);
    } catch (error) {
      toast('Action failed', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  if (loading && users.length === 0) return <LoadingBlock label="Loading user directory…" />;
  return (
    <div>
      <SectionHead eyebrow="Moderation · users" title="Accounts & access." body="Search accounts and restrict abusive players. Admins are protected from ban actions in this panel. Seeded demo accounts are marked in the database, not hidden." />
      <form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); load(query); }}>
        <div className="relative flex-1 max-w-md"><Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink/35" /><input className="input pl-8" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email…" /></div>
        <Button type="submit" variant="dark">Search</Button>
      </form>
      <div className="mt-3 overflow-x-auto border-2 border-ink bg-paper">
        <table className="w-full text-left text-xs">
          <thead className="border-b-2 border-ink bg-forest text-cream">
            <tr>{['Player', 'Role', 'Last seen', 'Status', 'Action'].map((head) => <th key={head} className="px-3 py-2 font-mono text-[8px] uppercase tracking-wider">{head}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-ink/10 last:border-0">
                <td className="px-3 py-2"><p className="font-bold">{user.displayName}</p><p className="font-mono text-[8px] text-ink/35">{user.email ?? user.id.slice(0, 8)}</p></td>
                <td className="px-3 py-2"><span className="chip">{ROLE_LABEL[user.role]}</span></td>
                <td className="px-3 py-2 text-[10px] text-ink/45">{relativeTime(user.lastSeenAt)}</td>
                <td className="px-3 py-2"><span className={cn('chip', user.banned ? 'bg-danger text-white' : 'bg-mint')}>{user.banned ? 'suspended' : 'active'}</span></td>
                <td className="px-3 py-2">
                  <Button size="sm" variant={user.banned ? 'sun' : 'danger'} loading={busy === user.id} disabled={user.role === 'admin'} onClick={() => void toggleBan(user)} iconLeft={user.banned ? <UserCheck className="h-3 w-3" /> : <Ban className="h-3 w-3" />}>{user.banned ? 'Unban' : 'Ban'}</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <EmptyState icon={<ShieldCheck className="h-5 w-5" />} title="No accounts match" body="Try a different search." />}
      </div>
      <p className="mt-2 text-[9px] text-ink/35">Banning revokes sessions. Never use these tools to access or expose real patient information; none is collected by design.</p>
    </div>
  );
}
