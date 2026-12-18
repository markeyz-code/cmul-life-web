import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Brain, Clock3, FlaskConical, ListChecks, RotateCcw, Sparkles, Timer } from 'lucide-react';
import type { CourseMastery } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, ProgressBar, SectionHead, Stat, Tabs } from '../components/ui';
import { toast } from '../store/toast';
import { cn } from '../lib/cn';

interface Course { courseCode: string; courseTitle: string; phase: string; count: number }
interface ReviewData { dueCount: number; dueQuestions: { id: string; courseCode: string; stem: string; dueAt: string }[]; mastery: CourseMastery[]; totalReviewItems: number }
interface HistoryItem { id: string; mode: string; courseCode?: string; score?: number; total?: number; percent: number; submittedAt?: string }

export default function QuizHubPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [review, setReview] = useState<ReviewData | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [tab, setTab] = useState('all');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { profile } = useGameStore();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [courseData, reviewData, historyData] = await Promise.all([
        api.get<Course[]>('/content/quiz-courses', { auth: false }),
        api.get<ReviewData>('/quiz/review'),
        api.get<HistoryItem[]>('/quiz/history'),
      ]);
      setCourses(courseData);
      setReview(reviewData);
      setHistory(historyData);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const start = async (mode: string, courseCode?: string, count?: number) => {
    setStarting(`${mode}-${courseCode ?? 'all'}`);
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', { mode, courseCode, count });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (err) {
      toast('Could not start quiz', 'error', errorMessage(err));
    } finally {
      setStarting(null);
    }
  };

  const masteryMap = new Map((review?.mastery ?? []).map((entry) => [entry.courseCode, entry]));
  const filtered = tab === 'all' ? courses : courses.filter((course) => course.phase === tab);
  const avgMastery = review?.mastery.length
    ? Math.round(review.mastery.reduce((sum, item) => sum + item.mastery, 0) / review.mastery.length)
    : 0;

  if (loading) return <LoadingBlock label="Loading question bank…" />;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Student desk · question bank"
        title="Practise until the pattern clicks."
        body="Server-scored MCQ/SBA practice, spaced repetition, timed drills and mock exams. 100 original sample questions. Not official past questions."
        action={<Button variant="dark" onClick={() => start('practice')} disabled={Boolean(starting)} iconRight={<ArrowRight className="h-4 w-4" />}>Quick 10-question drill</Button>}
      />

      {error && <div className="mt-4 border-2 border-danger bg-danger/10 p-3 text-xs text-danger">{error}</div>}

      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Questions attempted" value={profile?.counters.questionsAnswered ?? 0} tone="lime" icon={<Brain className="h-4 w-4" />} />
        <Stat label="Correct answers" value={profile?.counters.correctAnswers ?? 0} tone="sun" icon={<ListChecks className="h-4 w-4" />} />
        <Stat label="Average mastery" value={`${avgMastery}%`} tone="forest" icon={<Sparkles className="h-4 w-4" />} />
        <Stat label="Review queue" value={review?.dueCount ?? 0} hint="due now" tone="orange" icon={<RotateCcw className="h-4 w-4" />} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_.6fr]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="h3">Courses</h2>
            <Tabs
              tabs={[
                { id: 'all', label: 'All' },
                { id: 'preclinical', label: 'Preclinical' },
                { id: 'paraclinical', label: 'Paraclinical' },
                { id: 'clinical', label: 'Clinical' },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {filtered.map((course) => {
              const mastery = masteryMap.get(course.courseCode);
              return (
                <div key={course.courseCode} className="border-2 border-ink bg-paper p-3 shadow-brut-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="chip bg-lime">{course.courseCode}</span>
                      <h3 className="mt-1.5 font-display text-sm uppercase leading-tight">{course.courseTitle}</h3>
                      <p className="mt-0.5 font-mono text-[8px] uppercase tracking-wider text-ink/40">{course.count} sample questions · {course.phase}</p>
                    </div>
                    <span className="font-display text-xl">{mastery?.mastery ?? 0}%</span>
                  </div>
                  <ProgressBar value={mastery?.mastery ?? 0} className="mt-2 h-1.5" tone="lime" label={`${course.courseTitle} mastery`} />
                  <div className="mt-2 flex gap-1.5">
                    <Button size="sm" onClick={() => start('practice', course.courseCode, 10)} loading={starting === `practice-${course.courseCode}`} disabled={Boolean(starting)}>Practice</Button>
                    <Button size="sm" variant="sun" onClick={() => start('timed', course.courseCode, 10)} loading={starting === `timed-${course.courseCode}`} disabled={Boolean(starting)} iconLeft={<Timer className="h-3 w-3" />}>Timed</Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="panel p-3">
            <p className="eyebrow">Modes</p>
            <div className="mt-2 space-y-1.5">
              {[
                { mode: 'practice', title: 'Practice', body: '10 mixed questions, no hard timer. Explanations at the end.', icon: BookOpen, tone: 'bg-lime' },
                { mode: 'timed', title: 'Timed drill', body: '15 questions in 15 real minutes. Pressure practice.', icon: Clock3, tone: 'bg-sun' },
                { mode: 'practical', title: 'Practical spotter', body: 'Anatomy-flavoured practical prompts for the dissection bench.', icon: FlaskConical, tone: 'bg-mint' },
                { mode: 'exam', title: 'Mock exam', body: '20 questions, 30 minutes, pass mark 50%, carryover practice.', icon: Brain, tone: 'bg-orange' },
              ].map((mode) => (
                <button
                  key={mode.mode}
                  onClick={() => start(mode.mode, mode.mode === 'practical' ? 'ANA101' : undefined, mode.mode === 'practical' ? 5 : mode.mode === 'timed' ? 15 : mode.mode === 'exam' ? 20 : 10)}
                  disabled={Boolean(starting)}
                  className={cn('flex w-full items-start gap-2 border-2 border-ink p-2 text-left hover:-translate-y-0.5 transition-transform', mode.tone)}
                >
                  <mode.icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-[11px] font-bold uppercase">{mode.title}</span>
                    <span className="block text-[9px] leading-snug opacity-65">{mode.body}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel p-3">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Due for review</p>
              <span className="font-display text-lg">{review?.dueCount ?? 0}</span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/50">Spaced repetition reschedules missed questions sooner. Correct answers push them further out.</p>
            {review?.dueQuestions.slice(0, 3).map((question) => (
              <div key={question.id} className="mt-1.5 border border-ink/15 bg-cream p-1.5 text-[10px]">
                <span className="font-mono text-[8px] font-bold uppercase text-orange">{question.courseCode}</span>
                <p className="line-clamp-2">{question.stem}</p>
              </div>
            ))}
            {review && review.dueCount > 0 && (
              <Button size="sm" variant="dark" className="mt-2 w-full" onClick={() => start('practice')}>Review due questions</Button>
            )}
          </div>

          <div className="border-2 border-ink bg-sun/60 p-3">
            <p className="font-display text-[11px] uppercase">Non-medical-advice notice</p>
            <p className="mt-1 text-[9px] leading-relaxed text-ink/55">Questions are original sample teaching content. They are not official past questions and must not guide real patient care. Verify with course material and local protocols.</p>
          </div>
        </aside>
      </div>

      <div className="mt-5">
        <h2 className="h3 mb-2">Recent attempts</h2>
        {history.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-5 w-5" />} title="No attempts yet" body="Start a quick drill. Every answer updates your course mastery and spaced-repetition queue." />
        ) : (
          <div className="overflow-x-auto border-2 border-ink bg-paper">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-ink bg-forest text-cream">
                <tr>
                  <th className="px-3 py-2 font-mono text-[8px] uppercase tracking-wider">Mode</th>
                  <th className="px-3 py-2 font-mono text-[8px] uppercase tracking-wider">Course</th>
                  <th className="px-3 py-2 font-mono text-[8px] uppercase tracking-wider">Score</th>
                  <th className="px-3 py-2 font-mono text-[8px] uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 8).map((attempt) => (
                  <tr key={attempt.id} className="border-b border-ink/10 last:border-0">
                    <td className="px-3 py-2 font-semibold capitalize">{attempt.mode}</td>
                    <td className="px-3 py-2">{attempt.courseCode ?? 'Mixed'}</td>
                    <td className="px-3 py-2"><span className={cn('font-bold', attempt.percent >= 50 ? 'text-forest' : 'text-danger')}>{attempt.score}/{attempt.total} · {attempt.percent}%</span></td>
                    <td className="px-3 py-2 text-ink/45">{attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
