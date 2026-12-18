import { useEffect, useState } from 'react';
import { Award, Check, Flame, Lock, Sparkles, Star, Target } from 'lucide-react';
import type { SeasonEvent } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { LoadingBlock, ProgressBar, SectionHead } from '../components/ui';
import { QuestsPanel, type QuestSummary } from '../components/game/QuestsPanel';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

interface BadgeEntry { id: string; name: string; description: string; icon: string; tier: string; earned: boolean; awardedAt: string | null }

export default function AchievementsPage() {
  const [quests, setQuests] = useState<QuestSummary | null>(null);
  const [events, setEvents] = useState<SeasonEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const setProfile = useGameStore((state) => state.setProfile);
  const profile = useGameStore((state) => state.profile);

  const load = async () => {
    try {
      const [questData, eventData] = await Promise.all([
        api.get<QuestSummary>('/gamification'),
        api.get<SeasonEvent[]>('/content/events', { auth: false }),
      ]);
      setQuests(questData);
      setEvents(eventData);
    } catch (error) {
      toast('Achievements unavailable', 'error', errorMessage(error));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const claim = async (id: string) => {
    try {
      const result = await api.post<{ profile: any; claimed: { xp: number }; badges: string[] }>(`/gamification/quests/${id}/claim`);
      setProfile(result.profile);
      toast('Reward claimed', 'success', `+${result.claimed.xp} XP`);
      await load();
    } catch (error) {
      toast('Could not claim', 'error', errorMessage(error));
    }
  };

  if (loading || !quests) return <LoadingBlock label="Opening the trophy cabinet…" />;
  const earned = quests.badges.filter((badge) => badge.earned);

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Gamification · streaks · seasons"
        title="Progress you can point to."
        body="XP, badges, daily quests, weekly challenges and seasonal events reward accurate navigation knowledge and healthy study balance. All rewards are in-game only."
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-2 border-ink bg-lime p-3"><Star className="h-4 w-4" /><p className="mt-1 font-display text-2xl">{profile?.xp ?? 0}</p><p className="font-mono text-[8px] uppercase">total XP</p></div>
        <div className="border-2 border-ink bg-sun p-3"><Flame className="h-4 w-4" /><p className="mt-1 font-display text-2xl">{quests.streak}</p><p className="font-mono text-[8px] uppercase">day streak</p></div>
        <div className="border-2 border-ink bg-forest p-3 text-cream"><Award className="h-4 w-4 text-lime" /><p className="mt-1 font-display text-2xl">{earned.length}</p><p className="font-mono text-[8px] uppercase text-cream/50">badges earned</p></div>
        <div className="border-2 border-ink bg-orange p-3"><Target className="h-4 w-4" /><p className="mt-1 font-display text-2xl">{quests.weeklyXp}</p><p className="font-mono text-[8px] uppercase">weekly XP</p></div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_.75fr]">
        <div className="panel overflow-hidden">
          <div className="border-b-2 border-ink bg-forest px-3 py-2 text-cream"><h2 className="font-display text-sm uppercase">Quests & challenges</h2></div>
          <QuestsPanel data={quests} onClaim={claim} />
        </div>

        <div className="space-y-3">
          <div className="panel overflow-hidden">
            <div className="border-b-2 border-ink px-3 py-2"><h2 className="h3">Seasonal events</h2></div>
            <div className="p-3 space-y-2">
              {events.map((event) => (
                <div key={event.id} className="border-2 border-ink p-2" style={{ background: event.accent }}>
                  <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase">{event.title}</p><span className="chip bg-paper text-ink">sample</span></div>
                  <p className="mt-1 text-[10px] leading-relaxed opacity-65">{event.description}</p>
                </div>
              ))}
              {events.length === 0 && <p className="text-xs text-ink/45">No active seasonal events.</p>}
            </div>
          </div>
          <div className="border-2 border-ink bg-cream p-3">
            <p className="font-display text-xs uppercase">Healthy habits are scored</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/55">Rest reduces stress, meals restore hunger and study sessions build knowledge. Burnout is a game mechanic, not a badge of honour.</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h2 className="h2">Badge cabinet</h2>
        <p className="text-xs text-ink/50">{earned.length} of {quests.badges.length} earned. Badges are cosmetic game records only.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {quests.badges.map((badge) => (
            <div key={badge.id} className={cn('border-2 border-ink p-3', badge.earned ? 'bg-paper shadow-brut-sm' : 'bg-cream/70 opacity-65')}>
              <div className="flex items-start justify-between">
                <div className={cn('flex h-9 w-9 items-center justify-center border-2 border-ink', badge.earned ? 'bg-lime' : 'bg-sand')}>
                  {badge.earned ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
                <span className="chip">{badge.tier}</span>
              </div>
              <p className="mt-2 text-xs font-bold">{badge.name}</p>
              <p className="text-[10px] leading-relaxed text-ink/50">{badge.description}</p>
              {badge.earned ? <p className="mt-1 flex items-center gap-1 font-mono text-[8px] uppercase text-forest"><Check className="h-3 w-3" /> earned</p> : <p className="mt-1 font-mono text-[8px] uppercase text-ink/25">locked</p>}
            </div>
          ))}
        </div>
      </div>

      <p className="mt-5 border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55"><Sparkles className="mr-1 inline h-3 w-3" /> Rewards are XP, badges and cosmetic unlocks. Game Naira and XP have no cash value and cannot be exchanged.</p>
    </div>
  );
}
