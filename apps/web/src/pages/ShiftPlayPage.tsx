import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, HeartPulse, RotateCcw, ShieldCheck, Stethoscope, XCircle } from 'lucide-react';
import type { ScenarioPublic, ScenarioPublicStep } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { LoadingBlock, ProgressBar } from '../components/ui';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

export default function ShiftPlayPage() {
  const { scenarioId } = useParams();
  const startedRef = useRef(false);
  const [scenario, setScenario] = useState<ScenarioPublic | null>(null);
  const [run, setRun] = useState<any>(null);
  const [step, setStep] = useState<ScenarioPublicStep | null>(null);
  const [progress, setProgress] = useState({ current: 1, total: 1 });
  const [choice, setChoice] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ wrong: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const setProfile = useGameStore((state) => state.setProfile);
  const refreshProfile = useGameStore((state) => state.refreshProfile);
  const navigate = useNavigate();

  useEffect(() => {
    if (!scenarioId || startedRef.current) return;
    startedRef.current = true;
    api.post<any>(`/journeys/${scenarioId}/start`)
      .then((data) => {
        setScenario(data.scenario);
        setRun(data.run);
        setStep(data.currentStep);
        setProgress(data.progress);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [scenarioId]);

  const submit = async (payload: { stepId: string; choiceId?: string; note?: string }) => {
    if (!run || !step) return;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await api.post<any>(`/journeys/runs/${run.id}/step`, payload);
      if (response.wrong) {
        setFeedback({ wrong: true, text: response.feedback });
        toast('Decision challenged', 'warning');
        return;
      }
      setFeedback({ wrong: false, text: response.feedback });
      if (response.completed) {
        setResult(response);
        setRun(response.run);
        await refreshProfile();
      } else {
        setRun(response.run);
        setStep(response.nextStep);
        setProgress((current) => ({ current: current.current + 1, total: current.total }));
        setChoice(null);
        setNote('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      toast('Could not submit decision', 'error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <p className="font-display text-2xl uppercase">Shift could not start</p>
        <p className="mt-2 text-sm text-ink/55">{error}</p>
        <div className="mt-4 flex justify-center gap-2">
          <Link to="/shifts"><Button variant="dark">Back to shifts</Button></Link>
          <Link to="/play"><Button variant="sun">Open map</Button></Link>
        </div>
      </div>
    );
  }
  if (!scenario || !step) return <LoadingBlock label="Handing over the shift…" />;

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-3 py-6 sm:px-6">
        <div className="border-2 border-ink bg-forest p-5 text-cream shadow-brut">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-lime">Shift complete</p>
          <h1 className="h2 mt-1 text-cream">{scenario.title}</h1>
          <div className="mt-4 flex flex-wrap items-end gap-6">
            <div><p className="font-display text-5xl leading-none text-lime">{result.score}</p><p className="font-mono text-[8px] uppercase text-cream/50">team performance / 1000</p></div>
            <div><p className="font-display text-3xl leading-none">+{result.awards?.xp ?? 0}</p><p className="font-mono text-[8px] uppercase text-cream/50">XP earned</p></div>
            <div><p className="font-display text-3xl leading-none">{result.run.wrongTurns}</p><p className="font-mono text-[8px] uppercase text-cream/50">weak decisions</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={`/journeys/${scenario.id}/guide`}><Button variant="sun" iconLeft={<ClipboardList className="h-4 w-4" />}>Printable shift brief</Button></Link>
            <Link to="/shifts"><Button variant="ghost" className="border border-cream/30 text-cream">Back to shifts</Button></Link>
            <Button variant="ghost" className="border border-cream/30 text-cream" onClick={() => window.location.reload()} iconLeft={<RotateCcw className="h-4 w-4" />}>Repeat shift</Button>
          </div>
        </div>
        {result.awards?.badges?.length > 0 && <p className="mt-3 border-2 border-ink bg-sun p-2 text-xs font-bold uppercase">New badge: {result.awards.badges.join(', ')}</p>}
        <div className="mt-3 border-2 border-ink bg-paper p-4">
          <h2 className="h3">Teaching points</h2>
          <div className="mt-2 space-y-1.5">
            {scenario.guide.map((guide) => (
              <div key={guide.order} className="flex gap-2 border-b border-ink/10 pb-1.5 text-[11px]">
                <span className="font-mono font-bold text-orange">{guide.order}.</span>
                <div><strong>{guide.action}</strong><p className="text-ink/50">{guide.note}</p></div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55">{scenario.disclaimer}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <Link to="/shifts" className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-ink/50 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> All shifts
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">Shift simulation · {scenario.difficulty}</p>
          <h1 className="h2 mt-1">{scenario.title}</h1>
        </div>
        <span className="chip bg-plum text-white">{progress.current}/{progress.total} decisions</span>
      </div>
      <ProgressBar value={progress.current} max={progress.total} className="mt-2 h-2" tone="plum" />

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_250px]">
        <div className="panel p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-forest" />
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink/50">Step {progress.current} · {step.type}</p>
            </div>
            <span className="flex items-center gap-1 border border-ink/20 bg-cream px-1.5 py-0.5 font-mono text-[8px] uppercase"><ShieldCheck className="h-3 w-3" /> no real patient data</span>
          </div>
          <h2 className="mt-3 font-display text-xl uppercase leading-tight">{step.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">{step.instruction}</p>

          {(step.type === 'choose' || step.type === 'queue') && (
            <div className="mt-4 space-y-2">
              {step.choices?.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setChoice(option.id)}
                  className={cn('w-full border-2 border-ink p-3 text-left text-xs leading-relaxed', choice === option.id ? 'bg-lime' : 'bg-paper hover:bg-cream')}
                >
                  {option.label}
                </button>
              ))}
              <Button loading={busy} disabled={!choice} onClick={() => void submit({ stepId: step.id, choiceId: choice ?? undefined })} iconRight={<ArrowRight className="h-4 w-4" />}>Commit decision</Button>
            </div>
          )}

          {step.type === 'write' && (
            <div className="mt-4">
              <textarea className="input min-h-[150px] text-xs" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Write a fictional SBAR handover. Do not enter real identifiers." maxLength={2000} />
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[9px] text-ink/35">{note.length}/2000 · fictional documentation</span>
                <Button loading={busy} disabled={note.trim().length < 20} onClick={() => void submit({ stepId: step.id, note })} iconRight={<ArrowRight className="h-4 w-4" />}>Submit handover</Button>
              </div>
            </div>
          )}

          {step.type === 'navigate' && (
            <div className="mt-4 border-2 border-ink bg-sun/60 p-3">
              <p className="text-xs">This brief includes a location. Open the map and use the waypoint to continue.</p>
              <Link to="/play"><Button size="sm" className="mt-2">Open map</Button></Link>
            </div>
          )}

          {feedback && (
            <div className={cn('mt-3 flex gap-2 border-2 p-3 text-xs leading-relaxed', feedback.wrong ? 'border-danger bg-danger/10' : 'border-forest bg-mint')}>
              {feedback.wrong ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />}
              <p>{feedback.text}</p>
            </div>
          )}
        </div>

        <aside className="space-y-2">
          <div className="border-2 border-ink bg-night p-3 text-cream">
            <p className="font-mono text-[8px] uppercase tracking-wider text-lime">Call room</p>
            <p className="mt-2 flex items-center gap-1 text-xs"><HeartPulse className="h-3.5 w-3.5 text-orange" /> Fictional patient load</p>
            <p className="mt-1 flex items-center gap-1 text-xs"><ClipboardList className="h-3.5 w-3.5 text-sun" /> Escalation & handover scored</p>
            <p className="mt-3 border-t border-cream/15 pt-2 text-[9px] leading-relaxed text-cream/45">Weak decisions add 60 penalty points. You can retry the shift after completion.</p>
          </div>
          {feedback && !feedback.wrong && progress.current < progress.total && (
            <Button full loading={busy} onClick={() => setFeedback(null)}>Next decision</Button>
          )}
          <div className="border-2 border-ink bg-sun/60 p-3 text-[9px] leading-relaxed text-ink/55">
            Scenario cases are fictional. This is not a clinical protocol. In real care, follow supervision, local policy and your scope of competence.
          </div>
        </aside>
      </div>
    </div>
  );
}
