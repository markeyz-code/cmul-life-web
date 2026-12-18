import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Flag, MapPin, Printer, ShieldAlert } from 'lucide-react';
import type { ScenarioPublic } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { DisclaimerCard, LoadingBlock } from '../components/ui';
import { MODE_LABEL } from '../lib/labels';
import { toast } from '../store/toast';

export default function JourneyGuidePage() {
  const { scenarioId } = useParams();
  const [scenario, setScenario] = useState<ScenarioPublic | null>(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();
  const { profile, setTargetZone } = useGameStore();

  useEffect(() => {
    if (!scenarioId) return;
    api.get<ScenarioPublic>(`/content/scenarios/${scenarioId}/guide`, { auth: false })
      .then(setScenario)
      .catch((err) => setError(errorMessage(err)));
  }, [scenarioId]);

  const start = async () => {
    if (!scenario) return;
    if (scenario.mode === 'practitioner') {
      navigate(`/shifts/${scenario.id}`);
      return;
    }
    setStarting(true);
    try {
      const data = await api.post<any>(`/journeys/${scenario.id}/start`);
      const target = data.currentStep?.targetZoneIds?.[0];
      if (target) setTargetZone(target);
      toast('Journey started', 'success');
      navigate('/play');
    } catch (err) {
      toast('Could not start', 'error', errorMessage(err));
    } finally {
      setStarting(false);
    }
  };

  if (error) return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-danger">{error}</div>;
  if (!scenario) return <LoadingBlock label="Opening route guide…" />;

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 print:max-w-none print:px-0 sm:px-6">
      <div className="no-print flex items-center justify-between gap-2">
        <Link to="/journeys" className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-ink/50 hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> All journeys
        </Link>
        <div className="flex gap-2">
          <Button size="sm" variant="sun" onClick={() => window.print()} iconLeft={<Printer className="h-3.5 w-3.5" />}>Print route</Button>
          <Button size="sm" variant="dark" loading={starting} onClick={() => void start()} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
            {scenario.mode === 'practitioner' ? 'Open shift' : 'Play it'}
          </Button>
        </div>
      </div>

      <article className="print-route mt-4">
        <header className="border border-ink/10 bg-white p-5 text-ink">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-forest/20 bg-[#F4F9F0] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-forest">{MODE_LABEL[scenario.mode]}</span>
            <span className="border border-ink/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-ink/50">{scenario.difficulty}</span>
            <span className="border border-ink/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-ink/50">{scenario.estimatedMinutes} min</span>
          </div>
          <h1 className="mt-3 font-display text-3xl uppercase leading-none sm:text-4xl">{scenario.title}</h1>
          <p className="mt-2 max-w-3xl text-sm text-ink/60">{scenario.summary}</p>
        </header>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="border-2 border-ink bg-sun/60 p-3">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider"><Flag className="h-3.5 w-3.5" /> Verify before relying</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/65">{scenario.verifyFlag}</p>
          </div>
          <div className="border-2 border-ink bg-paper p-3">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider"><ShieldAlert className="h-3.5 w-3.5 text-danger" /> Educational only</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/65">{scenario.disclaimer}</p>
          </div>
        </div>

        <section className="mt-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Printed route · sample</p>
              <h2 className="h2 mt-1">The correct sequence</h2>
            </div>
            <p className="font-mono text-[9px] uppercase text-ink/35">Target pass {scenario.passScore}/1000</p>
          </div>
          <ol className="mt-3 space-y-2">
            {scenario.guide.map((step) => (
              <li key={step.order} className="flex gap-3 border-2 border-ink bg-paper p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-lime font-display text-sm">{step.order}</span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">{step.action}</p>
                  {step.zoneName && <p className="mt-0.5 flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider text-orange"><MapPin className="h-3 w-3" /> {step.zoneName}</p>}
                  <p className="mt-1 text-[11px] leading-relaxed text-ink/55">{step.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-5 print:break-before-page">
          <h2 className="h3">Decision points in the game</h2>
          <div className="mt-2 space-y-2">
            {scenario.steps.map((step, index) => (
              <div key={step.id} className="border border-ink/20 bg-cream p-3">
                <p className="font-mono text-[8px] font-bold uppercase tracking-wider text-ink/35">Stop {index + 1} · {step.type}</p>
                <p className="mt-0.5 text-xs font-bold">{step.title}</p>
                <p className="mt-0.5 text-[10px] text-ink/50">{step.instruction}</p>
                <p className="mt-1 border-l-2 border-lime pl-2 text-[9px] italic text-ink/45">{step.guide}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-5 border-t-2 border-ink pt-3 text-[9px] leading-relaxed text-ink/40">
          Printed from CMUL Life on {new Date().toLocaleString()}. This is an unofficial educational game. All patients,
          fees, routes and procedures are sample data. No real patient data. In an emergency, go to the nearest emergency
          unit. Verify with official LUTH/CMUL staff and signage.
        </footer>
      </article>

      <div className="no-print mt-4"><DisclaimerCard /></div>

      {profile && (
        <div className="no-print mt-3 border-2 border-ink bg-cream p-3 text-[10px] text-ink/50">
          Game tip: routes start from the main gate. Your character can walk the map or use the waypoint. The guide remains
          available even after the journey ends.
        </div>
      )}
    </div>
  );
}
