import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, RotateCcw, XCircle } from 'lucide-react';
import type { ClerkingCase } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { Button } from '../components/Button';
import { LoadingBlock, ProgressBar } from '../components/ui';
import { useGameStore } from '../store/game';
import { cn } from '../lib/cn';

type PublicStage = ClerkingCase['stages'][number] & { options: { id: string; label: string; correct?: boolean; feedback?: string }[] };

export default function ClerkingPage() {
  const { caseId } = useParams();
  const setProfile = useGameStore((state) => state.setProfile);
  const [caseData, setCaseData] = useState<(Omit<ClerkingCase, 'stages'> & { stages: PublicStage[] }) | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; feedback: string } | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (!caseId) return;
    api.get<any>(`/student/clerking/${caseId}`).then(setCaseData).catch((err) => setError(errorMessage(err)));
  }, [caseId]);

  if (error) return <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-danger">{error}</div>;
  if (!caseData) return <LoadingBlock label="Opening fictional case notes…" />;

  const stage = caseData.stages[stageIndex];
  const last = stageIndex === caseData.stages.length - 1;

  const choose = async (optionId: string) => {
    if (feedback) return;
    setSelected(optionId);
    setBusy(true);
    try {
      const response = await api.post<{ correct: boolean; feedback: string }>(`/student/clerking/${caseData.id}/stage`, {
        stageId: stage.id,
        optionId,
      });
      setFeedback({ correct: response.correct, feedback: response.feedback });
      setAnswers((current) => ({ ...current, [stage.id]: optionId }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    if (last) {
      setBusy(true);
      try {
        const response = await api.post<any>(`/student/clerking/${caseData.id}/complete`, { answers });
        setResult(response);
        if (response.profile) setProfile(response.profile);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setBusy(false);
      }
    } else {
      setStageIndex((value) => value + 1);
      setSelected(null);
      setFeedback(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-3 py-6 sm:px-6">
        <div className={cn('border-2 border-ink p-5 shadow-brut', result.passed ? 'bg-lime' : 'bg-orange')}>
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em]">Clerking station complete</p>
          <h1 className="h2 mt-1">{result.score}/{result.total} stages · {result.percent}%</h1>
          <p className="mt-2 text-sm">{result.passed ? 'Passed the in-game station. Keep practising the sequence.' : 'Below the in-game pass mark. Review the explanations and try again.'}</p>
          <p className="mt-1 text-xs font-semibold">+{result.xp} XP</p>
          <div className="mt-3 flex gap-2">
            <Button variant="dark" onClick={() => window.location.reload()} iconLeft={<RotateCcw className="h-4 w-4" />}>Retry case</Button>
            <Link to="/postings"><Button variant="ghost">Postings desk</Button></Link>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {result.details.map((detail: any) => (
            <div key={detail.stageId} className={cn('border-2 border-ink bg-paper p-3', detail.correct ? 'border-l-8 border-l-forest' : 'border-l-8 border-l-danger')}>
              <div className="flex items-center gap-2">
                {detail.correct ? <CheckCircle2 className="h-4 w-4 text-forest" /> : <XCircle className="h-4 w-4 text-danger" />}
                <p className="text-xs font-bold uppercase">{detail.title}</p>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink/60">{detail.feedback}</p>
            </div>
          ))}
          <div className="border-2 border-ink bg-sun p-3 text-xs leading-relaxed">
            <strong>Teaching point:</strong> {result.teachingPoint}
          </div>
          <p className="text-[9px] leading-relaxed text-ink/35">{result.verifyFlag}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <Link to="/postings" className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-ink/50 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Postings & clerking
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">{caseData.posting} · fictional case</p>
          <h1 className="h2 mt-1">{caseData.title}</h1>
        </div>
        <span className="chip bg-orange">No real patient data</span>
      </div>
      <p className="mt-2 max-w-3xl text-sm text-ink/55">{caseData.presentation}</p>

      <div className="mt-4 flex items-center gap-2">
        <ProgressBar value={stageIndex + (feedback ? 1 : 0)} max={caseData.stages.length} className="h-2 flex-1" tone="lime" />
        <span className="font-mono text-[9px] uppercase text-ink/45">Stage {stageIndex + 1}/{caseData.stages.length}</span>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_180px]">
        <div className="panel p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-orange" />
            <p className="font-mono text-[9px] font-bold uppercase tracking-wider">{stage.title}</p>
          </div>
          <h2 className="mt-2 font-display text-lg leading-tight sm:text-xl">{stage.prompt}</h2>
          <div className="mt-4 space-y-2">
            {stage.options.map((option) => {
              const chosen = selected === option.id;
              return (
                <button
                  key={option.id}
                  disabled={Boolean(feedback) || busy}
                  onClick={() => void choose(option.id)}
                  className={cn(
                    'w-full border-2 border-ink p-3 text-left text-xs leading-relaxed transition-colors',
                    chosen ? 'bg-lime' : 'bg-paper hover:bg-cream',
                    feedback && !chosen && 'opacity-50',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {feedback && (
            <div className={cn('mt-3 border-2 p-3 text-xs leading-relaxed', feedback.correct ? 'border-forest bg-mint' : 'border-danger bg-danger/10')}>
              <div className="flex items-center gap-1.5 font-bold uppercase">
                {feedback.correct ? <CheckCircle2 className="h-4 w-4 text-forest" /> : <XCircle className="h-4 w-4 text-danger" />}
                {feedback.correct ? 'Correct' : 'Review this'}
              </div>
              <p className="mt-1">{feedback.feedback}</p>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <Button disabled={!feedback} loading={busy} onClick={() => void next()} iconRight={<ArrowRight className="h-4 w-4" />}>
              {last ? 'Finish station' : 'Next stage'}
            </Button>
          </div>
        </div>
        <aside className="space-y-2">
          {caseData.stages.map((entry, index) => (
            <div key={entry.id} className={cn('flex items-center gap-2 border-2 border-ink p-2 text-[10px] font-bold uppercase', index < stageIndex ? 'bg-mint' : index === stageIndex ? 'bg-lime' : 'bg-paper opacity-50')}>
              <span className="flex h-5 w-5 items-center justify-center border border-ink bg-paper font-mono text-[8px]">{index + 1}</span>
              {entry.title}
            </div>
          ))}
          <div className="border-2 border-ink bg-sun/60 p-2 text-[9px] leading-relaxed text-ink/50">Fictional case. Not medical advice. Work under supervision in real clinical settings.</div>
        </aside>
      </div>
    </div>
  );
}
