import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ClipboardList,
  Clock,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  MapPin,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Timer,
  Wallet,
  Zap,
} from 'lucide-react';
import type { AttendanceRecord, PlayerProfile, TimetableSession } from '@cmul/shared';
import { PHASE_LABEL, WEEKDAY_LONG, WEEKDAY_SHORT } from '../lib/labels';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, Modal, ProgressBar, SectionHead, Stat, Tabs } from '../components/ui';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

interface TimetableResponse {
  level: number;
  phase: string;
  title: string;
  sessions: TimetableSession[];
  today: TimetableSession[];
  active: TimetableSession | null;
  next: TimetableSession | null;
  clock: PlayerProfile['clock'];
  attendance: AttendanceRecord[];
  attendanceCount: number;
  examWindows: { id: string; title: string; week: number; note: string }[];
  postings: { id: string; name: string; focus: string; sampleData: boolean }[];
  sampleData: boolean;
  disclaimer: string;
}
interface PostingResponse {
  phase: string;
  level: number;
  activePostings: string[];
  availablePostings: { id: string; name: string; focus: string; sampleData: boolean }[];
  clinicalReady: boolean;
  note: string;
  verifyFlag: string;
}
interface AcademicProgress {
  level: number;
  phase: string;
  semester: 1 | 2;
  graduated: boolean;
  eligible: boolean;
  next: { level: number; semester: 1 | 2; graduation: boolean; label: string } | null;
  requirements: { passedMockExams: number; requiredPassedMockExams: number; masteryCourses: number; requiredMasteryCourses: number };
  history: { level: number; semester: 1 | 2; promotedAt: string; graduated: boolean }[];
  note: string;
}

interface ExamInfo {
  season: string;
  semesterWeek: number;
  stress: number;
  knowledge: number;
  examWindows: { id: string; title: string; week: number; note: string }[];
  results: PlayerProfile['examResults'];
  carryovers: number;
  note: string;
  mastery: PlayerProfile['courseMastery'];
}

export default function StudentPage() {
  const { profile, setProfile, currentZoneId, setTargetZone } = useGameStore();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState<TimetableResponse | null>(null);
  const [postings, setPostings] = useState<PostingResponse | null>(null);
  const [exam, setExam] = useState<ExamInfo | null>(null);
  const [progressInfo, setProgressInfo] = useState<AcademicProgress | null>(null);
  const [promoting, setPromoting] = useState(false);
  const [graduationOpen, setGraduationOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('today');
  const [day, setDay] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [timetableData, postingsData, examData, progressData] = await Promise.all([
        api.get<TimetableResponse>('/student/timetable'),
        api.get<PostingResponse>('/student/postings'),
        api.get<ExamInfo>('/student/exams'),
        api.get<AcademicProgress>('/student/progress'),
      ]);
      setTimetable(timetableData);
      setPostings(postingsData);
      setExam(examData);
      setProgressInfo(progressData);
      setDay(timetableData.clock.weekday);
    } catch (error) {
      toast('Student desk unavailable', 'error', errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!profile) return null;
  if (profile.mode !== 'student') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<GraduationCap className="h-5 w-5" />}
          title="Student desk is for MBBS characters"
          body="Create a student character to access the timetable, postings, OSCE stations and exams. Other modes still have wayfinding and shifts."
          action={<Link to="/journeys"><Button variant="dark">Browse journeys</Button></Link>}
        />
      </div>
    );
  }
  if (loading || !timetable) return <LoadingBlock label="Opening student desk…" />;

  const activeSession = timetable.active;
  const canCheckIn = activeSession?.zoneId === currentZoneId;
  const attendedIds = new Set(timetable.attendance.map((record) => record.sessionId));
  const days = Array.from({ length: 5 }, (_, index) => index);
  const daySessions = timetable.sessions.filter((session) => session.day === day).sort((a, b) => a.startMinute - b.startMinute);
  const attendanceRate = timetable.sessions.length ? Math.min(100, Math.round((timetable.attendanceCount / Math.max(1, timetable.sessions.length)) * 100)) : 0;

  const checkIn = async (session: TimetableSession) => {
    if (!currentZoneId) {
      toast('Walk to the venue', 'warning', 'Open the map and move to the class venue before checking in.');
      return;
    }
    setBusy(`checkin-${session.id}`);
    try {
      const result = await api.post<{ profile: PlayerProfile; xp: number; badges: string[] }>('/student/attendance', {
        sessionId: session.id,
        zoneId: currentZoneId,
      });
      setProfile(result.profile);
      toast('Attendance saved', 'success', `+${result.xp} XP`);
      await load();
    } catch (error) {
      toast('Check-in failed', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const startQuiz = async (mode: string, courseCode?: string, count?: number) => {
    setBusy(`quiz-${mode}-${courseCode ?? 'all'}`);
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', { mode, courseCode, count });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (error) {
      toast('Could not start quiz', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const startExam = async () => {
    setBusy('exam');
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', { mode: 'exam', count: 20 });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (error) {
      toast('Could not start mock exam', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const promote = async () => {
    setPromoting(true);
    try {
      const result = await api.post<{ profile: PlayerProfile; progress: AcademicProgress; graduating: boolean; message: string }>('/student/promote');
      setProfile(result.profile);
      setProgressInfo(result.progress);
      if (result.graduating) setGraduationOpen(true);
      toast(result.graduating ? 'MBBS pathway complete' : 'Semester review passed', 'success', result.message);
      await load();
    } catch (error) {
      toast('Semester review blocked', 'error', errorMessage(error));
    } finally {
      setPromoting(false);
    }
  };

  const budgetAction = async (type: 'allowance' | 'rent') => {
    setBusy(type);
    try {
      const result = await api.post<{ profile: PlayerProfile; amount?: number; rent?: number; note: string }>(`/game/${type}`);
      setProfile(result.profile);
      toast(type === 'allowance' ? 'Allowance claimed' : 'Rent paid', 'success', result.note);
      await load();
    } catch (error) {
      toast('Budget action blocked', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow={`Student desk · ${PHASE_LABEL[profile.student!.phase]} · Level ${profile.student!.level}`}
        title={timetable.title}
        body="Timetable, attendance, lecture sprints, postings, OSCE stations, mock exams and student budgeting. All schedules are sample content — verify official CMUL information."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="sun" onClick={() => setTargetZone(activeSession?.zoneId ?? 'cmul-library')} iconLeft={<Compass className="h-4 w-4" />}>Map a class route</Button>
            <Link to="/quiz"><Button variant="dark" iconRight={<ArrowRight className="h-4 w-4" />}>Question bank</Button></Link>
          </div>
        }
      />

      {progressInfo?.graduated && (
        <div className="mt-4 flex flex-col gap-2 border border-ink/10 bg-white p-4 text-ink shadow-brut sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-forest">MBBS pathway complete</p>
            <h2 className="mt-1 font-display text-2xl uppercase">Con-grad-ulations.</h2>
            <p className="mt-1 text-xs text-ink/60">You completed the fictional CMUL Life MBBS loop. Convocation is a game moment with no real academic standing.</p>
          </div>
          <Button variant="sun" onClick={() => setGraduationOpen(true)} iconLeft={<GraduationCap className="h-4 w-4" />}>Open graduation card</Button>
        </div>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Attendance records" value={timetable.attendanceCount} hint={`${attendanceRate}% of this weekly timetable`} tone="lime" icon={<CalendarDays className="h-4 w-4" />} />
        <Stat label="Knowledge" value={`${Math.round(profile.vitals.knowledge)}`} hint="raised by study, quizzes and class" tone="cream" icon={<BookOpen className="h-4 w-4" />} />
        <Stat label="Stress" value={`${Math.round(profile.vitals.stress)}`} hint={profile.vitals.stress >= 70 ? 'High — rest before it bites' : 'Within a manageable range'} tone={profile.vitals.stress >= 70 ? 'orange' : 'sun'} icon={<HeartPulse className="h-4 w-4" />} />
        <Stat label="Carryovers" value={exam?.carryovers ?? 0} hint="In-game mock exams only" tone="cream" icon={<RotateCcw className="h-4 w-4" />} />
      </div>

      <div className="mt-4">
        <Tabs
          tabs={[
            { id: 'today', label: 'Today' },
            { id: 'timetable', label: 'Timetable' },
            { id: 'postings', label: 'Postings' },
            { id: 'budget', label: 'Money & survival' },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'today' && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-3">
            <div className="border border-ink/10 bg-white p-4 text-ink shadow-brut">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-forest">Now · {WEEKDAY_LONG[timetable.clock.weekday]} · week {timetable.clock.semesterWeek}</p>
                  <h2 className="mt-2 font-display text-2xl uppercase leading-none">
                    {activeSession ? activeSession.topic : timetable.next ? `Next: ${timetable.next.topic}` : 'No class scheduled today'}
                  </h2>
                  <p className="mt-2 text-xs text-ink/60">
                    {activeSession
                      ? `${activeSession.courseCode} · ${activeSession.type} · ${activeSession.zoneName}`
                      : timetable.next
                        ? `${timetable.next.courseCode} · ${timetable.next.zoneName} · ${formatTime(timetable.next.startMinute)}`
                        : 'Use the free block for library study, a lecture sprint or a wayfinding journey.'}
                  </p>
                </div>
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center border-2 border-lime bg-lime text-ink">
                  <span className="font-display text-xl leading-none">{String(timetable.clock.hour).padStart(2, '0')}</span>
                  <span className="font-mono text-[8px]">{String(timetable.clock.minute).padStart(2, '0')}</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {activeSession ? (
                  <>
                    <Button
                      size="sm"
                      variant={canCheckIn ? 'primary' : 'sun'}
                      loading={busy === `checkin-${activeSession.id}`}
                      onClick={() => void checkIn(activeSession)}
                      iconLeft={canCheckIn ? <Check className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                    >
                      {canCheckIn ? 'Check in attendance' : 'Walk to venue first'}
                    </Button>
                    <Button size="sm" variant="sun" onClick={() => void startQuiz('practical', activeSession.courseCode, 3)} iconLeft={<Zap className="h-3.5 w-3.5" />}>Lecture sprint</Button>
                    <Button size="sm" variant="ghost" className="border border-ink/15" onClick={() => setTargetZone(activeSession.zoneId)} iconLeft={<Compass className="h-3.5 w-3.5" />}>Set route</Button>
                  </>
                ) : (
                  <Button size="sm" variant="sun" onClick={() => void startQuiz('practice', undefined, 10)} iconLeft={<BookOpen className="h-3.5 w-3.5" />}>Quick revision drill</Button>
                )}
              </div>
            </div>

            <div className="panel p-4">
              <div className="flex items-center justify-between">
                <h2 className="h3">Today&apos;s timetable</h2>
                <span className="chip bg-sun">sample</span>
              </div>
              <div className="mt-3 space-y-1.5">
                {timetable.today.length === 0 && <p className="text-xs text-ink/45">No sample classes today. Check another day or use the library.</p>}
                {timetable.today.map((session) => {
                  const attended = attendedIds.has(session.id);
                  const isActive = activeSession?.id === session.id;
                  return (
                    <div key={session.id} className={cn('flex items-center gap-2 border-2 border-ink p-2', isActive ? 'bg-lime' : 'bg-cream')}>
                      <div className="w-12 shrink-0 border-r border-ink/20 text-center">
                        <p className="font-mono text-[10px] font-bold">{formatTime(session.startMinute)}</p>
                        <p className="font-mono text-[8px] text-ink/40">{formatTime(session.endMinute)}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">{session.courseCode} · {session.topic}</p>
                        <p className="truncate font-mono text-[8px] uppercase tracking-wider text-ink/40">{session.type} · {session.zoneName}</p>
                      </div>
                      {attended ? <span className="chip bg-mint"><Check className="h-3 w-3" /> attended</span> : isActive ? <Button size="sm" className="h-6 px-2 text-[8px]" onClick={() => void checkIn(session)}>Check in</Button> : <span className="font-mono text-[8px] uppercase text-ink/25">upcoming</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <QuickCard title="OSCE stations" body="Order the steps, beat the timer and see the model sequence." icon={<Stethoscope className="h-5 w-5" />} href="/student/osce" tone="bg-sun" />
              <QuickCard title="Clinical clerking" body="History → exam → investigation → diagnosis → management." icon={<ClipboardList className="h-5 w-5" />} href="/postings" tone="bg-mint" />
              <QuickCard title="Dissection bench" body="Five anatomy spotter prompts for practical confidence." icon={<FlaskConical className="h-5 w-5" />} onClick={() => void startQuiz('practical', 'ANA101', 5)} tone="bg-plum text-white" />
              <QuickCard title="Mock exam season" body="20 questions, 30 minutes, pass/fail and carryover practice." icon={<Timer className="h-5 w-5" />} href="/student/exams" tone="bg-orange" />
            </div>
          </div>

          <aside className="space-y-3">
            <div className="panel p-3">
              <p className="eyebrow">Study balance</p>
              <div className="mt-2 space-y-2">
                <Meter label="Stress" value={profile.vitals.stress} tone={profile.vitals.stress >= 70 ? 'danger' : 'orange'} />
                <Meter label="Knowledge" value={profile.vitals.knowledge} tone="forest" />
                <Meter label="Energy" value={profile.needs.energy} tone="sky" />
                <Meter label="Hunger" value={profile.needs.hunger} tone="sun" />
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-ink/45">High stress slows knowledge gains. Rest is not laziness; it is part of safe practice.</p>
            </div>
            <div className="panel p-3">
              <div className="flex items-center justify-between">
                <div><p className="eyebrow">Semester review</p><p className="mt-0.5 font-display text-sm uppercase">MBBS {progressInfo?.level ?? profile.student!.level} · Sem {progressInfo?.semester ?? 1}</p></div>
                <GraduationCap className="h-5 w-5 text-forest" />
              </div>
              {progressInfo?.graduated ? (
                <p className="mt-2 border border-forest bg-mint p-2 text-[10px] font-bold uppercase">Graduated · {progressInfo.history.length} review{progressInfo.history.length === 1 ? '' : 's'} completed</p>
              ) : (
                <>
                  <div className="mt-2 space-y-1.5">
                    <ProgressBar value={progressInfo?.requirements.passedMockExams ?? 0} max={progressInfo?.requirements.requiredPassedMockExams ?? 1} className="h-1.5" tone="lime" />
                    <div className="flex justify-between font-mono text-[8px] uppercase text-ink/40"><span>mock exam since review</span><span>{progressInfo?.requirements.passedMockExams ?? 0}/1</span></div>
                    <ProgressBar value={progressInfo?.requirements.masteryCourses ?? 0} max={progressInfo?.requirements.requiredMasteryCourses ?? 3} className="h-1.5" tone="sky" />
                    <div className="flex justify-between font-mono text-[8px] uppercase text-ink/40"><span>courses at 50%+</span><span>{progressInfo?.requirements.masteryCourses ?? 0}/3</span></div>
                  </div>
                  <Button size="sm" className="mt-2 w-full" disabled={!progressInfo?.eligible} loading={promoting} onClick={() => void promote()} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                    {progressInfo?.eligible ? `Review for ${progressInfo.next?.label ?? 'next semester'}` : 'Requirements pending'}
                  </Button>
                  <p className="mt-1 text-[8px] leading-tight text-ink/35">Take a passing mock exam and build three courses to 50%+ mastery.</p>
                </>
              )}
            </div>
            <div className="border-2 border-ink bg-sun p-3">
              <p className="eyebrow">Exam season</p>
              <p className="mt-1 font-display text-lg uppercase leading-none">{exam?.season ?? 'Campus time'}</p>
              <p className="mt-1 text-[10px] text-ink/55">{exam?.note}</p>
              <Button size="sm" variant="dark" className="mt-2" loading={busy === 'exam'} onClick={startExam}>Start 20-question mock</Button>
            </div>
            <div className="panel p-3">
              <p className="eyebrow">Latest results</p>
              {(exam?.results ?? []).slice(0, 3).map((result) => (
                <div key={result.id} className="mt-1.5 flex items-center justify-between border border-ink/15 bg-cream p-1.5 text-[10px]">
                  <span className="truncate">{result.title}</span>
                  <span className={cn('font-bold', result.passed ? 'text-forest' : 'text-danger')}>{result.score}/{result.total}</span>
                </div>
              ))}
              {(!exam || exam.results.length === 0) && <p className="mt-1 text-[10px] text-ink/40">No mock results yet.</p>}
              <Link to="/student/exams" className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase underline">Open exam desk <ArrowRight className="h-3 w-3" /></Link>
            </div>
            <div className="border-2 border-ink bg-cream p-3 text-[9px] leading-relaxed text-ink/45">
              {timetable.disclaimer}
            </div>
          </aside>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="mt-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="h2">Weekly sample timetable</h2>
              <p className="text-xs text-ink/50">Game time advances while you play. Check-in is only possible near the scheduled venue.</p>
            </div>
            <div className="flex gap-1">
              {days.map((item) => (
                <button key={item} onClick={() => setDay(item)} className={cn('border-2 border-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase', day === item ? 'bg-forest text-cream' : 'bg-paper')}>
                  {WEEKDAY_SHORT[item]}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {daySessions.length === 0 && <EmptyState icon={<CalendarDays className="h-5 w-5" />} title="Free day" body="No sample sessions scheduled. Use the study, library or question bank." />}
            {daySessions.map((session) => {
              const attended = timetable.attendance.some((record) => record.sessionId === session.id);
              return (
                <div key={session.id} className="flex flex-col gap-2 border-2 border-ink bg-paper p-3 sm:flex-row sm:items-center">
                  <div className="w-24 shrink-0 border-l-4 border-lime pl-2">
                    <p className="font-mono text-xs font-bold">{formatTime(session.startMinute)}–{formatTime(session.endMinute)}</p>
                    <p className="font-mono text-[8px] uppercase text-ink/40">{session.type}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{session.courseCode} · {session.courseTitle}</p>
                    <p className="text-[11px] text-ink/55">{session.topic}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[9px] font-semibold uppercase text-ink/40"><MapPin className="h-3 w-3" /> {session.zoneName}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {attended && <span className="chip bg-mint"><Check className="h-3 w-3" /> attended</span>}
                    <Button size="sm" variant="sun" onClick={() => setTargetZone(session.zoneId)}>Route</Button>
                    {day === timetable.clock.weekday && session.zoneId === currentZoneId && <Button size="sm" loading={busy === `checkin-${session.id}`} onClick={() => void checkIn(session)}>Check in</Button>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55">
            {timetable.disclaimer} Venue names in this game are illustrative sample labels.
          </div>
        </div>
      )}

      {tab === 'postings' && (
        <div className="mt-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="h2">Clinical postings</h2>
              <p className="max-w-2xl text-xs text-ink/50">{postings?.note}</p>
            </div>
            <Link to="/postings"><Button variant="dark" iconRight={<ArrowRight className="h-4 w-4" />}>Open posting & clerking desk</Button></Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {postings?.availablePostings.map((posting) => (
              <div key={posting.id} className={cn('border-2 border-ink p-4 shadow-brut-sm', postings.activePostings.includes(posting.name) ? 'bg-lime' : 'bg-paper')}>
                <div className="flex items-start justify-between">
                  <BriefcaseBusiness className="h-5 w-5" />
                  {postings.activePostings.includes(posting.name) && <span className="chip bg-forest text-cream">active</span>}
                </div>
                <h3 className="mt-3 font-display text-base uppercase">{posting.name}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-ink/60">{posting.focus}</p>
                <p className="mt-2 font-mono text-[8px] uppercase tracking-wider text-ink/35">sample posting</p>
              </div>
            ))}
          </div>
          <div className="mt-3 border-2 border-ink bg-cream p-3 text-[10px] text-ink/50">{postings?.verifyFlag}</div>
        </div>
      )}

      {tab === 'budget' && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_.7fr]">
          <div className="panel p-4">
            <p className="eyebrow">Student money & survival</p>
            <h2 className="h2 mt-1">Budget the Game Naira.</h2>
            <p className="mt-2 text-sm text-ink/55">Every amount is fictional. Game Naira cannot be bought, sold or withdrawn. This is a budgeting game, not a wallet.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="border-2 border-ink bg-sun p-3">
                <p className="font-mono text-[9px] uppercase tracking-wider">Weekly allowance</p>
                <p className="mt-1 font-display text-2xl">₲2,200</p>
                <Button size="sm" className="mt-2" loading={busy === 'allowance'} onClick={() => void budgetAction('allowance')}>Claim this week</Button>
              </div>
              <div className="border-2 border-ink bg-orange p-3">
                <p className="font-mono text-[9px] uppercase tracking-wider">Sample rent</p>
                <p className="mt-1 font-display text-2xl">₲3,200</p>
                <Button size="sm" className="mt-2" loading={busy === 'rent'} onClick={() => void budgetAction('rent')}>Pay semester rent</Button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="border border-ink/20 p-2 text-center"><Wallet className="mx-auto h-4 w-4" /><p className="mt-1 text-base font-bold">₲{profile.money.toLocaleString()}</p><p className="font-mono text-[7px] uppercase text-ink/40">balance</p></div>
              <div className="border border-ink/20 p-2 text-center"><Sparkles className="mx-auto h-4 w-4" /><p className="mt-1 text-base font-bold">{profile.needs.hunger.toFixed(0)}</p><p className="font-mono text-[7px] uppercase text-ink/40">hunger</p></div>
              <div className="border border-ink/20 p-2 text-center"><Clock className="mx-auto h-4 w-4" /><p className="mt-1 text-base font-bold">W{profile.clock.semesterWeek}</p><p className="font-mono text-[7px] uppercase text-ink/40">semester week</p></div>
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-ink/45">Need more money? Use the side-hustle action at the market, gate or food stalls. Work and study both consume time and energy.</p>
          </div>
          <div className="space-y-3">
            <div className="border border-ink/10 bg-white p-4 text-ink">
              <p className="eyebrow">Budget rule of thumb</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">Food, transport, rent and rest compete for the same fictional wallet. There is no shame in a cheap meal or a free study session.</p>
            </div>
            <div className="panel p-3">
              <p className="eyebrow">Attendance log</p>
              <p className="mt-1 font-display text-2xl">{timetable.attendanceCount}</p>
              <p className="text-[10px] text-ink/45">sessions checked in. Attendance is a learning mechanic, not an official record.</p>
              <div className="mt-2 space-y-1">
                {timetable.attendance.slice(0, 4).map((record) => (
                  <p key={`${record.sessionId}-${record.gameDay}`} className="flex justify-between border-b border-ink/10 py-0.5 text-[9px]"><span>{record.courseCode}</span><span className="text-ink/35">day {record.gameDay}</span></p>
                ))}
                {timetable.attendance.length === 0 && <p className="text-[9px] text-ink/40">No check-ins yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal open={graduationOpen} onClose={() => setGraduationOpen(false)} title="Convocation · game only">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center border-2 border-ink bg-lime shadow-brut"><GraduationCap className="h-10 w-10" /></div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-orange">CMUL Life · MBBS pathway</p>
          <h2 className="font-display text-3xl uppercase leading-none">You did the thing.</h2>
          <p className="text-sm text-ink/60">In this fictional game world, {profile.displayName} has completed the MBBS semester loop through {progressInfo?.history.length ?? 0} reviews.</p>
          <div className="border-2 border-ink bg-sun/60 p-3 text-left text-[10px] leading-relaxed text-ink/55">
            This is a game achievement only. It is not a degree, licence, clinical credential or official CMUL result. No real patient data was used. Keep learning with qualified educators and supervised clinical practice.
          </div>
          <div className="flex justify-center gap-2"><Link to="/achievements"><Button variant="dark">Badge cabinet</Button></Link><Button variant="ghost" onClick={() => setGraduationOpen(false)}>Close</Button></div>
        </div>
      </Modal>

      <p className="mt-6 text-[9px] leading-relaxed text-ink/35">{profile.money >= 0 ? '' : ''}Game Naira is fictional. No real payments or withdrawals are possible. Academic results in this game have no real standing.</p>
    </div>
  );
}

function QuickCard({ title, body, icon, href, onClick, tone }: { title: string; body: string; icon: React.ReactNode; href?: string; onClick?: () => void; tone: string }) {
  const content = (
    <div className={cn('group h-full border-2 border-ink p-3 shadow-brut-sm transition-transform hover:-translate-y-0.5', tone)}>
      <div className="flex items-start justify-between">{icon}<ArrowRight className="h-4 w-4 opacity-40 transition-transform group-hover:translate-x-0.5" /></div>
      <p className="mt-3 text-xs font-bold uppercase">{title}</p>
      <p className="mt-1 text-[10px] leading-relaxed opacity-65">{body}</p>
    </div>
  );
  if (href) return <Link to={href}>{content}</Link>;
  return <button onClick={onClick} className="text-left">{content}</button>;
}

function Meter({ label, value, tone }: { label: string; value: number; tone: 'forest' | 'orange' | 'danger' | 'sky' | 'sun' }) {
  return (
    <div>
      <div className="flex justify-between font-mono text-[9px] uppercase"><span className="text-ink/50">{label}</span><span>{Math.round(value)}</span></div>
      <ProgressBar value={value} className="mt-0.5 h-1.5" tone={tone} />
    </div>
  );
}

function formatTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
