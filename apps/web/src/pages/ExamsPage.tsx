import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Brain, CalendarDays, RotateCcw, Timer, TrendingUp } from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, ProgressBar, SectionHead, Stat } from '../components/ui';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

interface ExamInfo {
  season: string;
  semesterWeek: number;
  stress: number;
  knowledge: number;
  examWindows: { id: string; title: string; week: number; note: string }[];
  results: { id: string; title: string; score: number; total: number; passed: boolean; carryover: boolean; takenAt: string }[];
  carryovers: number;
  note: string;
  mastery: { courseCode: string; mastery: number; attempted: number; correct: number }[];
}

export default function ExamsPage() {
  const profile = useGameStore((state) => state.profile);
  const [info, setInfo] = useState<ExamInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    api.get<ExamInfo>('/student/exams').then(setInfo).catch((err) => toast('Exam desk unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const startExam = async (courseCode?: string) => {
    setBusy(true);
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', { mode: 'exam', courseCode, count: 20 });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (error) {
      toast('Could not start mock exam', 'error', errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (profile?.mode !== 'student') return <div className="px-4 py-10"><EmptyState icon={<CalendarDays className="h-5 w-5" />} title="Student mode required" body="Exam season and carryover practice are part of the student pathway." /></div>;
  if (loading || !info) return <LoadingBlock label="Opening exam desk…" />;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow={`Exam season · week ${info.semesterWeek}`}
        title="Pressure is part of the syllabus. Panic is not."
        body="Mock exams use sample questions, a 30-minute timer and a 50% in-game pass mark. Carryovers are game mechanics, not real academic records."
        action={<Link to="/student"><Button variant="ghost">Student desk</Button></Link>}
      />

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="In-game stress" value={Math.round(info.stress)} hint={info.stress >= 70 ? 'High — rest and reduce load' : 'Manageable'} tone={info.stress >= 70 ? 'orange' : 'sun'} icon={<AlertTriangle className="h-4 w-4" />} />
        <Stat label="Knowledge" value={Math.round(info.knowledge)} tone="forest" icon={<Brain className="h-4 w-4" />} />
        <Stat label="Mock exams taken" value={info.results.length} tone="cream" icon={<Timer className="h-4 w-4" />} />
        <Stat label="Carryover flags" value={info.carryovers} tone="lime" icon={<RotateCcw className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_.7fr]">
        <div className="space-y-3">
          <div className="border-2 border-ink bg-forest p-4 text-cream shadow-brut">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-lime">Semester mock</p>
                <h2 className="mt-1 font-display text-2xl uppercase leading-none">20 questions. 30 minutes. 50% pass.</h2>
                <p className="mt-2 max-w-md text-xs text-cream/60">Mixed sample questions across the bank. Passing awards XP; failing adds stress and a carryover flag so you can revisit.</p>
              </div>
              <Button variant="primary" loading={busy} onClick={() => void startExam()} iconLeft={<Timer className="h-4 w-4" />}>Start mock exam</Button>
            </div>
          </div>

          <div className="panel p-4">
            <div className="flex items-center justify-between">
              <h2 className="h3">Course mastery</h2>
              <Link to="/quiz" className="text-[9px] font-bold uppercase underline">Practise</Link>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {info.mastery.map((entry) => (
                <div key={entry.courseCode} className="border border-ink/20 p-2">
                  <div className="flex items-center justify-between text-[10px]"><span className="font-bold">{entry.courseCode}</span><span>{entry.mastery}%</span></div>
                  <ProgressBar value={entry.mastery} className="mt-1 h-1.5" tone="lime" />
                  <p className="mt-1 font-mono text-[8px] uppercase text-ink/35">{entry.correct}/{entry.attempted} correct</p>
                </div>
              ))}
              {info.mastery.length === 0 && <p className="text-xs text-ink/45">No mastery data yet. Take a practice drill.</p>}
            </div>
          </div>

          <div className="panel">
            <div className="border-b-2 border-ink px-3 py-2"><h2 className="h3">Exam windows</h2></div>
            <div className="divide-y divide-ink/10">
              {info.examWindows.map((window) => (
                <div key={window.id} className="flex gap-3 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-sun font-display text-sm">W{window.week}</div>
                  <div>
                    <p className="text-xs font-bold">{window.title}</p>
                    <p className="text-[10px] text-ink/45">{window.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="panel p-3">
            <h2 className="h3">Results & carryovers</h2>
            {info.results.length === 0 ? (
              <EmptyState icon={<TrendingUp className="h-5 w-5" />} title="No mock results" body="Take the semester mock to see a result and carryover practice." />
            ) : (
              <div className="mt-2 space-y-1.5">
                {info.results.map((result) => (
                  <div key={result.id} className="border border-ink/20 bg-cream p-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-bold">{result.title}</p>
                      <span className={cn('font-display text-sm', result.passed ? 'text-forest' : 'text-danger')}>{result.score}/{result.total}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[8px] uppercase tracking-wider text-ink/40">
                      <span>{new Date(result.takenAt).toLocaleDateString()}</span>
                      <span>{result.passed ? 'passed' : 'carryover practice'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border-2 border-ink bg-sun/60 p-3">
            <p className="eyebrow">Rest is revision</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/60">
              High in-game stress reduces knowledge gains. Rest, eat and take breaks. For real wellbeing support, use
              qualified services — this game is not a mental-health service.
            </p>
          </div>
          <div className="panel p-3">
            <p className="eyebrow">Exam integrity</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/50">No official standing. Sample questions are original content. Do not treat scores as predictors of real performance.</p>
          </div>
          <p className="text-[9px] text-ink/35">{info.note}</p>
        </aside>
      </div>
    </div>
  );
}
