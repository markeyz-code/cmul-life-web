import { useEffect, useState } from 'react';
import { Crown, Flame, Medal, RefreshCw, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '@cmul/shared';
import { api } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { LoadingBlock, SectionHead, Tabs } from '../components/ui';
import { MODE_SHORT } from '../lib/labels';
import { cn } from '../lib/cn';

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [period, setPeriod] = useState<'all' | 'weekly'>('all');
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  const load = (next: 'all' | 'weekly') => {
    setLoading(true);
    api.get<LeaderboardEntry[]>(`/game/leaderboard?period=${next}`)
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(period);
  }, [period]);

  if (loading && entries.length === 0) return <LoadingBlock label="Counting the XP…" />;
  const podium = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Seasonal ladder · all-time + weekly"
        title="The campus leaderboard."
        body="XP comes from quizzes, safe navigation, shifts, lectures, streaks and quests. Seed demo players fill the board so you can see how it works."
        action={
          <Button variant="ghost" onClick={() => load(period)} iconLeft={<RefreshCw className="h-4 w-4" />}>Refresh</Button>
        }
      />

      <div className="mt-4 max-w-xs">
        <Tabs tabs={[{ id: 'all', label: 'All-time XP' }, { id: 'weekly', label: 'This week' }]} active={period} onChange={(id) => setPeriod(id as 'all' | 'weekly')} />
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3 sm:items-end">
        {podium.map((entry, index) => (
          <div
            key={entry.userId}
            className={cn(
              'relative border-2 border-ink p-3 shadow-brut',
              index === 0 ? 'bg-lime sm:order-2 sm:pb-6' : index === 1 ? 'bg-paper sm:order-1' : 'bg-sun sm:order-3',
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn('flex h-8 w-8 items-center justify-center border-2 border-ink font-display text-sm', index === 0 ? 'bg-forest text-lime' : 'bg-paper')}>
                {index + 1}
              </span>
              {index === 0 ? <Crown className="h-6 w-6" /> : index === 1 ? <Medal className="h-5 w-5" /> : <Trophy className="h-5 w-5" />}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Avatar avatar={entry.avatar} size={48} frame />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{entry.displayName}</p>
                <p className="font-mono text-[8px] uppercase tracking-wider text-ink/45">Lv {entry.level} · {MODE_SHORT[entry.mode]}</p>
              </div>
            </div>
            <p className="mt-3 font-display text-xl">{period === 'weekly' ? entry.weeklyXp : entry.xp} XP</p>
            {entry.isSeed && <p className="font-mono text-[7px] uppercase text-ink/30">sample player</p>}
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-hidden border-2 border-ink bg-paper">
        <div className="grid grid-cols-[40px_1fr_70px_70px] gap-2 border-b-2 border-ink bg-forest px-3 py-2 font-mono text-[8px] uppercase tracking-wider text-cream">
          <span>Rank</span><span>Player</span><span className="text-right">Level</span><span className="text-right">XP</span>
        </div>
        {rest.map((entry) => (
          <div key={entry.userId} className={cn('grid grid-cols-[40px_1fr_70px_70px] items-center gap-2 border-b border-ink/10 px-3 py-2 last:border-0', entry.isCurrentUser && 'bg-lime')}>
            <span className="font-mono text-xs font-bold">{entry.rank}</span>
            <div className="flex min-w-0 items-center gap-2">
              <Avatar avatar={entry.avatar} size={28} />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{entry.displayName} {entry.isCurrentUser && <span className="chip bg-forest text-cream">you</span>}</p>
                <p className="font-mono text-[7px] uppercase text-ink/35">{MODE_SHORT[entry.mode]}{entry.isSeed ? ' · sample' : ''}</p>
              </div>
            </div>
            <span className="text-right font-mono text-[10px]">{entry.level}</span>
            <span className="text-right font-mono text-xs font-bold">{period === 'weekly' ? entry.weeklyXp : entry.xp}</span>
          </div>
        ))}
        {entries.length === 0 && <p className="p-4 text-center text-xs text-ink/45">No leaderboard entries yet.</p>}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <div className="border-2 border-ink bg-paper p-3"><Flame className="h-4 w-4 text-orange" /><p className="mt-1 text-[10px] font-bold uppercase">Streaks</p><p className="text-[9px] text-ink/45">Daily activity adds XP and feeds the board.</p></div>
        <div className="border-2 border-ink bg-paper p-3"><Trophy className="h-4 w-4 text-forest" /><p className="mt-1 text-[10px] font-bold uppercase">Weekly reset</p><p className="text-[9px] text-ink/45">Weekly XP resets each ISO week; all-time XP stays.</p></div>
        <div className="border-2 border-ink bg-sun/60 p-3"><Crown className="h-4 w-4" /><p className="mt-1 text-[10px] font-bold uppercase">Sample data</p><p className="text-[9px] text-ink/45">Demo players are labelled. XP has no monetary value.</p></div>
      </div>
    </div>
  );
}
