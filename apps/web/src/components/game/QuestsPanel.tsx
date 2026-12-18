import { Check, Flame, Sparkles, Target } from 'lucide-react';
import type { QuestItem } from '@cmul/shared';
import { ProgressBar } from '../ui';
import { Button } from '../Button';
import { cn } from '../../lib/cn';

export interface QuestSummary {
  quests: { date: string; weekKey: string; items: QuestItem[] };
  streak: number;
  weeklyXp: number;
  xp: number;
  level: number;
  badges: { id: string; name: string; description: string; earned: boolean; tier: string }[];
}

export function QuestsPanel({
  data,
  onClaim,
  loading,
}: {
  data: QuestSummary | null;
  onClaim: (id: string) => Promise<void>;
  loading?: boolean;
}) {
  if (!data) return <div className="p-4 text-xs text-ink/40">Loading quests…</div>;
  const daily = data.quests.items.filter((item) => item.kind === 'daily');
  const weekly = data.quests.items.filter((item) => item.kind === 'weekly');
  return (
    <div className="space-y-3 p-3">
      <div className="grid grid-cols-3 gap-1.5">
        <div className="border border-ink bg-sun p-2 text-center">
          <Flame className="mx-auto h-4 w-4" />
          <p className="font-display text-lg leading-none">{data.streak}</p>
          <p className="font-mono text-[7px] uppercase tracking-wider">day streak</p>
        </div>
        <div className="border border-ink bg-lime p-2 text-center">
          <Sparkles className="mx-auto h-4 w-4" />
          <p className="font-display text-lg leading-none">{data.weeklyXp}</p>
          <p className="font-mono text-[7px] uppercase tracking-wider">weekly XP</p>
        </div>
        <div className="border border-ink bg-paper p-2 text-center">
          <Target className="mx-auto h-4 w-4" />
          <p className="font-display text-lg leading-none">{data.badges.filter((badge) => badge.earned).length}</p>
          <p className="font-mono text-[7px] uppercase tracking-wider">badges</p>
        </div>
      </div>
      <QuestGroup title="Daily quests" items={daily} onClaim={onClaim} />
      <QuestGroup title="Weekly challenges" items={weekly} onClaim={onClaim} />
      <p className="border border-ink/15 bg-cream p-2 text-[9px] leading-relaxed text-ink/40">
        Rewards are XP only. Game Naira and XP are fictional and cannot be withdrawn. Healthy actions such as rest and
        eating are part of the loop.
      </p>
      {loading && <p className="text-[10px] text-ink/40">Updating quests…</p>}
    </div>
  );
}

function QuestGroup({ title, items, onClaim }: { title: string; items: QuestItem[]; onClaim: (id: string) => Promise<void> }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/45">{title}</p>
      <div className="space-y-1.5">
        {items.map((quest) => {
          const done = quest.progress >= quest.target;
          return (
            <div key={quest.id} className={cn('border border-ink/20 bg-paper p-2', quest.claimed && 'opacity-50')}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold">{quest.title}</p>
                  <p className="text-[9px] text-ink/45">{quest.description}</p>
                </div>
                <span className="whitespace-nowrap border border-ink/20 bg-sun px-1 py-0.5 font-mono text-[8px] font-bold">+{quest.xp} XP</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <ProgressBar value={quest.progress} max={quest.target} tone="lime" className="h-1.5 flex-1" />
                <span className="font-mono text-[8px] text-ink/45">{quest.progress}/{quest.target}</span>
              </div>
              {quest.claimed ? (
                <p className="mt-1 flex items-center gap-1 text-[8px] font-bold uppercase text-forest"><Check className="h-3 w-3" /> Claimed</p>
              ) : done ? (
                <Button size="sm" className="mt-1.5 h-6 px-2 text-[8px]" onClick={() => void onClaim(quest.id)}>
                  Claim reward
                </Button>
              ) : null}
            </div>
          );
        })}
        {items.length === 0 && <p className="text-[10px] text-ink/40">New quests arrive tomorrow.</p>}
      </div>
    </div>
  );
}
