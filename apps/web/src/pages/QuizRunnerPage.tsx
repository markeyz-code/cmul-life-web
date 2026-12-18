import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { QuizAttemptPublic, QuizQuestionPublic, QuizResult } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { Button } from '../components/Button';
import { LoadingBlock, ProgressBar } from '../components/ui';
import { useGameStore } from '../store/game';
import { toast } from '../store/toast';
import { cn } from '../lib/cn';

export default function QuizRunnerPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const refreshProfile = useGameStore((state) => state.refreshProfile);
  const [attempt, setAttempt] = useState<QuizAttemptPublic | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [expandedDetail, setExpandedDetail] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    api.get<QuizAttemptPublic>(`/quiz/attempts/${attemptId}`)
      .then((data) => {
        setAttempt(data);
        setRemaining(Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000)));
      })
      .catch((err) => setError(errorMessage(err)));
  }, [attemptId]);

  const submit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    setConfirmSubmit(false);
    try {
      const response = await api.post<QuizResult>(`/quiz/attempts/${attempt.id}/submit`, { answers });
      setResult(response);
      await refreshProfile();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast('Submission failed', 'error', errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [attempt, answers, submitting, refreshProfile]);

  useEffect(() => {
    if (!attempt || result) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds <= 0) {
        window.clearInterval(timer);
        void submit();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempt, result, submit]);

  const current = attempt?.questions[index];
  const answeredCount = Object.keys(answers).length;

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="font-display text-2xl uppercase">Quiz unavailable</p>
        <p className="mt-2 text-sm text-ink/55">{error}</p>
        <Link to="/quiz"><Button className="mt-4" variant="dark">Back to question bank</Button></Link>
      </div>
    );
  }
  if (!attempt) return <LoadingBlock label="Preparing your questions…" />;

  if (result) {
    return <QuizResultView result={result} attempt={attempt} onRetry={() => navigate('/quiz')} />;
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const lowTime = remaining < 60;

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Quiz · {attempt.mode}</p>
          <h1 className="h2 mt-1">{attempt.courseCode ?? 'Mixed sample paper'}</h1>
        </div>
        <div className={cn('flex items-center gap-2 border-2 border-ink px-3 py-1.5 font-mono text-sm font-bold', lowTime ? 'bg-danger text-white' : 'bg-paper')}>
          <Clock className="h-4 w-4" />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
        <div className="panel p-4 sm:p-6">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase">
            <span>Question {index + 1} of {attempt.questions.length}</span>
            <span className="text-ink/40">{answeredCount} answered</span>
          </div>
          <ProgressBar value={index + 1} max={attempt.questions.length} className="mt-2 h-2" tone="lime" />
          {current && (
            <div className="mt-5">
              <div className="flex items-center gap-2">
                <span className="chip bg-forest text-cream">{current.courseCode}</span>
                <span className="chip">{current.type.toUpperCase()}</span>
                <span className="chip">{current.difficulty}</span>
              </div>
              <h2 className="mt-3 font-display text-xl leading-tight sm:text-2xl">{current.stem}</h2>
              <div className="mt-5 space-y-2">
                {current.options.map((option) => {
                  const selected = answers[current.id] === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: option.id }))}
                      className={cn(
                        'flex w-full items-start gap-2 border-2 border-ink p-3 text-left text-sm transition-colors',
                        selected ? 'bg-lime shadow-brut-sm' : 'bg-paper hover:bg-cream',
                      )}
                      aria-pressed={selected}
                    >
                      <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink font-mono text-[10px] font-bold', selected ? 'bg-forest text-cream' : 'bg-cream')}>
                        {option.id}
                      </span>
                      <span>{option.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="mt-6 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0} iconLeft={<ArrowLeft className="h-4 w-4" />}>Previous</Button>
            {index < attempt.questions.length - 1 ? (
              <Button variant="dark" onClick={() => setIndex((value) => Math.min(attempt.questions.length - 1, value + 1))} iconRight={<ArrowRight className="h-4 w-4" />}>Next</Button>
            ) : (
              <Button onClick={() => setConfirmSubmit(true)} loading={submitting} iconRight={<CheckCircle2 className="h-4 w-4" />}>Submit attempt</Button>
            )}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="panel p-3">
            <p className="eyebrow">Navigator</p>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {attempt.questions.map((question, questionIndex) => (
                <button
                  key={question.id}
                  onClick={() => setIndex(questionIndex)}
                  className={cn(
                    'flex h-8 items-center justify-center border border-ink font-mono text-[10px] font-bold',
                    questionIndex === index ? 'bg-forest text-cream' : answers[question.id] ? 'bg-lime' : 'bg-cream',
                  )}
                >
                  {questionIndex + 1}
                </button>
              ))}
            </div>
            <Button className="mt-3 w-full" size="sm" variant="orange" onClick={() => setConfirmSubmit(true)} disabled={submitting}>Submit now</Button>
          </div>
          <div className="border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/60">
            <p className="font-bold uppercase text-ink">Exam integrity</p>
            <p className="mt-1">The server scores this attempt. Options are randomised. Answers and explanations are only released after submission.</p>
          </div>
          <div className="border-2 border-ink bg-paper p-3 text-[10px] text-ink/50">
            <p className="font-bold uppercase text-ink">Sample content</p>
            <p className="mt-1">Not official past questions. No academic credit. Verify with your course material.</p>
          </div>
        </aside>
      </div>

      {confirmSubmit && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-night/65 p-4">
          <div className="panel w-full max-w-sm bg-paper p-4">
            <h2 className="h3">Submit this attempt?</h2>
            <p className="mt-1 text-xs text-ink/55">{answeredCount} of {attempt.questions.length} questions answered. You cannot change answers after submitting.</p>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => void submit()} loading={submitting}>Submit</Button>
              <Button variant="ghost" onClick={() => setConfirmSubmit(false)}>Keep going</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QuizResultView({ result, attempt, onRetry }: { result: QuizResult; attempt: QuizAttemptPublic; onRetry: () => void }) {
  const [detailId, setDetailId] = useState<string | null>(null);
  const tone = result.percent >= 70 ? 'bg-lime' : result.percent >= 50 ? 'bg-sun' : 'bg-danger text-white';
  return (
    <div className="mx-auto max-w-5xl px-3 py-6 sm:px-6">
      <div className={cn('border-2 border-ink p-5 shadow-brut sm:p-7', tone)}>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">{attempt.mode} attempt complete</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="h1 text-4xl sm:text-5xl">{result.percent}%</h1>
            <p className="mt-2 text-sm font-semibold">{result.score} of {result.total} correct · {result.passed ? 'Pass' : 'Below pass mark'} · +{result.xpAwarded} XP{result.worldBonus ? ` (incl. +${result.worldBonus} campus event bonus)` : ''} · Level {result.level}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="dark" onClick={onRetry} iconLeft={<RotateCcw className="h-4 w-4" />}>Try another</Button>
            <Link to="/quiz"><Button variant="ghost">Question bank</Button></Link>
          </div>
        </div>
      </div>

      {result.badgesAwarded.length > 0 && (
        <div className="mt-3 flex items-center gap-2 border-2 border-ink bg-sun p-2.5 text-xs font-bold uppercase"><Sparkles className="h-4 w-4" /> New badge: {result.badgesAwarded.join(', ')}</div>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_.6fr]">
        <div>
          <h2 className="h3 mb-2">Review answers</h2>
          <div className="space-y-2">
            {result.details.map((detail, detailIndex) => {
              const expanded = detailId === detail.questionId;
              const question = attempt.questions.find((item) => item.id === detail.questionId);
              return (
                <div key={detail.questionId} className={cn('border-2 border-ink bg-paper', detail.correct ? 'border-l-8 border-l-forest' : 'border-l-8 border-l-danger')}>
                  <button onClick={() => setDetailId(expanded ? null : detail.questionId)} className="flex w-full items-start gap-2 p-3 text-left">
                    {detail.correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] font-bold uppercase text-ink/35">Q{detailIndex + 1} · {question?.courseCode}</p>
                      <p className="mt-0.5 text-xs font-semibold">{detail.stem}</p>
                    </div>
                  </button>
                  {expanded && question && (
                    <div className="border-t border-ink/15 px-3 pb-3 pt-2">
                      {question.options.map((option) => (
                        <p key={option.id} className={cn('text-[11px]', option.id === detail.correctOptionId ? 'font-bold text-forest' : option.id === detail.chosenOptionId && !detail.correct ? 'text-danger line-through' : 'text-ink/60')}>
                          {option.id}. {option.text}
                        </p>
                      ))}
                      <div className="mt-2 border-l-4 border-lime bg-cream p-2 text-[11px] leading-relaxed">
                        <strong>Why:</strong> {detail.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <aside className="space-y-3">
          <div className="panel p-3">
            <p className="eyebrow">Course mastery</p>
            <div className="mt-2 space-y-2">
              {result.mastery.map((entry) => (
                <div key={entry.courseCode}>
                  <div className="flex justify-between text-[10px]"><span className="font-bold">{entry.courseCode}</span><span>{entry.mastery}%</span></div>
                  <ProgressBar value={entry.mastery} className="mt-0.5 h-1.5" tone="lime" />
                </div>
              ))}
            </div>
          </div>
          <div className="panel p-3">
            <p className="eyebrow">Spaced repetition</p>
            <p className="mt-1 font-display text-2xl">{result.reviewQueued}</p>
            <p className="text-[10px] text-ink/45">questions queued for early review. Missed items come back sooner.</p>
          </div>
          <div className="border-2 border-ink bg-sun/60 p-3 text-[9px] leading-relaxed text-ink/50">
            Results are in-game only. No academic credit or official standing. Questions are original sample content, not past papers.
          </div>
        </aside>
      </div>
    </div>
  );
}
