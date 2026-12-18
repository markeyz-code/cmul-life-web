import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, BookOpen, CheckCircle2, Flag, Map, MessageSquare, Route, TrendingUp, Users } from 'lucide-react';
import type { AnalyticsOverview } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { LoadingBlock, SectionHead, Stat } from '../../components/ui';
import { MODE_SHORT } from '../../lib/labels';
import { cn } from '../../lib/cn';

export default function AdminDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get<AnalyticsOverview>('/admin/analytics').then(setOverview).catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <div className="panel border-danger bg-danger/10 p-4 text-sm text-danger">{error}</div>;
  if (!overview) return <LoadingBlock label="Aggregating campus telemetry…" />;
  const maxActive = Math.max(1, ...overview.dailyActive.map((day) => day.count));

  return (
    <div>
      <SectionHead
        eyebrow="Admin · analytics"
        title="What the campus is doing."
        body="Aggregate learning and navigation signals. Seeded demo activity is included in this sample deployment; no real patient data is present."
        action={<span className="chip bg-sun">sample + live data</span>}
      />

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total users" value={overview.totalUsers} hint={`${overview.activeToday} active today`} tone="lime" icon={<Users className="h-4 w-4" />} />
        <Stat label="Journeys" value={overview.journeysStarted} hint={`${overview.journeysCompleted} completed · ${overview.completionRate}%`} tone="forest" icon={<Route className="h-4 w-4" />} />
        <Stat label="Quiz attempts" value={overview.quizAttempts} hint={`${overview.averageQuizScore}% average`} tone="sun" icon={<BookOpen className="h-4 w-4" />} />
        <Stat label="Open reports" value={overview.openReports} hint={`${overview.chatMessages} chat messages`} tone={overview.openReports ? 'orange' : 'cream'} icon={<Flag className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.35fr_.65fr]">
        <section className="panel p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Daily active</p>
              <h2 className="h3 mt-0.5">Last seven days</h2>
            </div>
            <Activity className="h-5 w-5 text-forest" />
          </div>
          <div className="mt-5 flex h-[190px] items-end gap-2">
            {overview.dailyActive.map((day) => (
              <div key={day.date} className="flex h-full flex-1 flex-col justify-end">
                <div className="group relative">
                  <div className="mb-1 text-center font-mono text-[9px] font-bold">{day.count}</div>
                  <div className="w-full border-2 border-ink bg-lime transition-all hover:bg-sun" style={{ height: `${Math.max(8, (day.count / maxActive) * 150)}px` }} />
                </div>
                <p className="mt-1 text-center font-mono text-[8px] uppercase text-ink/40">{day.date.slice(5)}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-ink/15 pt-2 text-[9px] uppercase tracking-wider text-ink/40">
            <span>7-day active: {overview.active7d}</span>
            <span>Profiles: {overview.totalProfiles}</span>
          </div>
        </section>

        <section className="panel p-4">
          <p className="eyebrow">Mode mix</p>
          <h2 className="h3 mt-0.5">Who is playing</h2>
          <div className="mt-3 space-y-2">
            {overview.modeBreakdown.map((entry) => {
              const percent = overview.totalProfiles ? Math.round((entry.count / overview.totalProfiles) * 100) : 0;
              return (
                <div key={entry.mode}>
                  <div className="flex justify-between text-[10px]"><span className="font-bold">{MODE_SHORT[entry.mode]}</span><span>{entry.count} · {percent}%</span></div>
                  <div className="mt-1 h-2 border border-ink bg-cream"><div className={`h-full ${entry.mode === 'student' ? 'bg-forest' : entry.mode === 'patient' ? 'bg-orange' : entry.mode === 'visitor' ? 'bg-sun' : 'bg-plum'}`} style={{ width: `${percent}%` }} /></div>
                </div>
              );
            })}
            {overview.modeBreakdown.length === 0 && <p className="text-xs text-ink/40">No profiles yet.</p>}
          </div>
          <div className="mt-4 border-t border-ink/15 pt-3">
            <p className="eyebrow">Completion rate</p>
            <p className="mt-1 font-display text-3xl">{overview.completionRate}%</p>
            <p className="text-[9px] text-ink/40">of started journeys completed</p>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.3fr_.7fr]">
        <section className="panel">
          <div className="flex items-center justify-between border-b-2 border-ink px-3 py-2">
            <div><p className="eyebrow">Learning friction</p><h2 className="h3">Most-failed navigation steps</h2></div>
            <AlertTriangle className="h-5 w-5 text-orange" />
          </div>
          <div className="divide-y divide-ink/10">
            {overview.topFailedSteps.map((step, index) => (
              <div key={`${step.scenarioId}-${step.stepId}`} className="flex items-center gap-2 px-3 py-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-ink bg-sun font-mono text-[9px] font-bold">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold">{step.stepTitle}</p>
                  <p className="truncate font-mono text-[8px] uppercase text-ink/35">{step.scenarioTitle}</p>
                </div>
                <span className="border border-danger bg-danger/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-danger">{step.failures} fail</span>
              </div>
            ))}
            {overview.topFailedSteps.length === 0 && <p className="p-3 text-xs text-ink/40">No failed steps recorded yet.</p>}
          </div>
          <div className="border-t border-ink/15 p-3 text-[9px] leading-relaxed text-ink/40">Use this signal to improve wayfinding copy or add more signage in the map. Failed steps are anonymous event records.</div>
        </section>

        <section className="space-y-2">
          {[
            { to: '/admin/map', icon: Map, title: 'Edit map zones', body: 'Add, move or delete sample buildings. Preserve verify flags.' },
            { to: '/admin/quiz', icon: BookOpen, title: 'Grow the question bank', body: 'CSV/JSON import, explanations and course tagging.' },
            { to: '/admin/scenarios', icon: Route, title: 'Fix route friction', body: 'Edit steps and branching feedback based on failed-step data.' },
            { to: '/admin/reports', icon: Flag, title: 'Moderation queue', body: 'Review reports, dismiss or action with a ban.' },
          ].map((action) => (
            <Link key={action.to} to={action.to} className="group flex items-start gap-2 border-2 border-ink bg-paper p-3 hover:bg-lime/40">
              <action.icon className="mt-0.5 h-4 w-4" />
              <div className="min-w-0 flex-1"><p className="text-xs font-bold">{action.title}</p><p className="text-[9px] leading-relaxed text-ink/45">{action.body}</p></div>
              <TrendingUp className="h-3.5 w-3.5 shrink-0 opacity-30 group-hover:opacity-100" />
            </Link>
          ))}
          <div className="border-2 border-ink bg-sun/60 p-3 text-[9px] leading-relaxed text-ink/50">
            <MessageSquare className="mb-1 h-3.5 w-3.5" />
            Analytics are operational aggregates, not academic research. Do not attempt to infer real patient information; none is collected.
          </div>
        </section>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-[9px] uppercase tracking-wider text-ink/35">
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-forest" /> No real patient data</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-forest" /> Role-guarded admin APIs</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-forest" /> Sample content flagged</span>
      </div>
    </div>
  );
}
