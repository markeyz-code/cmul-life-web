import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, HeartPulse, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import type { ScenarioPublic } from '@cmul/shared';
import { api } from '../lib/api';
import { Button } from '../components/Button';
import { LoadingBlock, SectionHead } from '../components/ui';
import { useGameStore } from '../store/game';
import { cn } from '../lib/cn';

export default function ShiftsPage() {
  const [scenarios, setScenarios] = useState<ScenarioPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const profile = useGameStore((state) => state.profile);

  useEffect(() => {
    api.get<ScenarioPublic[]>('/content/scenarios?mode=practitioner', { auth: false })
      .then(setScenarios)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingBlock label="Opening the call room…" />;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Practitioner shifts · call duty"
        title="The ward does not pause for your notes."
        body="Run fictional shifts covering triage priority, escalation, SBAR referral, teamwork, discharge and handover. Choices are scored. No real clinical protocol or patient data."
        action={<Link to="/journeys"><Button variant="ghost">Wayfinding journeys</Button></Link>}
      />

      {profile?.mode !== 'practitioner' && (
        <div className="mt-3 border-2 border-ink bg-sun/60 p-3 text-[11px] text-ink/60">
          You are in {profile?.mode ?? 'player'} mode. Practitioner shifts are still playable for learning, but a practitioner character gives the intended context.
        </div>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {scenarios.map((scenario) => (
          <article key={scenario.id} className="flex flex-col border-2 border-ink bg-paper shadow-brut">
            <div className="flex items-center justify-between border-b-2 border-ink bg-plum px-3 py-1.5 text-white">
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em]">Practitioner shift</span>
              <span className="chip bg-paper text-ink">{scenario.difficulty}</span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center gap-2">
                {scenario.id.includes('ae') ? <HeartPulse className="h-6 w-6 text-danger" /> : <Stethoscope className="h-6 w-6 text-forest" />}
                <h2 className="font-display text-lg uppercase leading-tight">{scenario.title}</h2>
              </div>
              <p className="mt-2 flex-1 text-[11px] leading-relaxed text-ink/55">{scenario.summary}</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                <div className="border border-ink/20 p-1.5"><p className="font-display text-sm">{scenario.steps.length}</p><p className="font-mono text-[7px] uppercase text-ink/40">decisions</p></div>
                <div className="border border-ink/20 p-1.5"><p className="font-display text-sm">{scenario.estimatedMinutes}m</p><p className="font-mono text-[7px] uppercase text-ink/40">shift</p></div>
                <div className="border border-ink/20 p-1.5"><p className="font-display text-sm">{scenario.xpReward}</p><p className="font-mono text-[7px] uppercase text-ink/40">max XP</p></div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">{scenario.tags.slice(0, 4).map((tag) => <span key={tag} className="chip text-[8px]">{tag}</span>)}</div>
              <div className="mt-3 flex gap-2">
                <Link to={`/shifts/${scenario.id}`} className="flex-1"><Button full iconRight={<ArrowRight className="h-4 w-4" />}>Start shift</Button></Link>
                <Link to={`/journeys/${scenario.id}/guide`}><Button variant="ghost" className="border-2 border-ink">Brief</Button></Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: 'Safety first', body: 'Escalation and supervision score higher than heroics.' },
          { icon: Users, title: 'Teamwork', body: 'Closed-loop communication and speaking up are assessed.' },
          { icon: ClipboardCheck, title: 'Handover', body: 'SBAR notes and pending tasks are part of the score.' },
        ].map((item) => (
          <div key={item.title} className="border-2 border-ink bg-cream p-3">
            <item.icon className="h-4 w-4 text-forest" />
            <p className="mt-1 font-display text-xs uppercase">{item.title}</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-ink/50">{item.body}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55">
        These shifts are educational simulations. They do not teach real prescribing, procedures or clinical protocols. In
        real practice, follow local guidelines, supervision and your scope of competence.
      </p>
    </div>
  );
}
