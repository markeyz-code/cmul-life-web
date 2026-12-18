import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Compass,
  Flag,
  Heart,
  HeartPulse,
  Info,
  MapPin,
  MessageCircle,
  MessageSquare,
  Minus,
  Plus,
  Sparkles,
  Siren,
  Target,
  Timer,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  formatGameClock,
  formatGameNaira,
  levelProgress,
  MONEY_NOTICE,
  type AmbientNpc,
  type Announcement,
  type ChatMessage,
  type NpcTalkResult,
  type MapLocation,
  type PlayerProfile,
  type SeasonEvent,
  type TimetableSession,
  type WorldState,
} from '@cmul/shared';
import { useGameStore } from '../store/game';
import { useRealtimeStore } from '../store/realtime';
import { useAuthStore } from '../store/auth';
import { useLocalPortrait } from '../hooks/useLocalPortrait';
import { api, errorMessage } from '../lib/api';
import { CampusCanvas, MiniMap } from '../components/game/CampusCanvas';
import { ChatPanel } from '../components/game/ChatPanel';
import { QuestsPanel, type QuestSummary } from '../components/game/QuestsPanel';
import { JourneyPanel, JourneySummaryModal, type ActiveJourney } from '../components/game/JourneyPanel';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Modal, ProgressBar, Stat, Tabs } from '../components/ui';
import { cn } from '../lib/cn';
import { ACTION_ICON, ACTION_LABEL, CATEGORY_TONE, MODE_SHORT, WEEKDAY_SHORT, needsTone } from '../lib/labels';
import { toast } from '../store/toast';

type PanelTab = 'zone' | 'chat' | 'quests';

interface JourneyApiResponse {
  active: boolean;
  run?: ActiveJourney['run'];
  scenario?: ActiveJourney['scenario'];
  currentStep?: ActiveJourney['currentStep'];
  progress?: { current: number; total: number };
}

const QUICK_ACTIONS = ['eat', 'rest', 'shower', 'toilet', 'fun', 'study', 'work', 'transport'];

export default function MapPage() {
  const { profile, map, setProfile, currentZoneId, setCurrentZone, targetZoneId, setTargetZone, refreshProfile } = useGameStore();
  const realtime = useRealtimeStore();
  const user = useAuthStore((state) => state.user);
  const localPortrait = useLocalPortrait(user?.id);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [zone, setZone] = useState<MapLocation | null>(null);
  const [selectedZone, setSelectedZone] = useState<MapLocation | null>(null);
  const [panelTab, setPanelTab] = useState<PanelTab>('zone');
  const [position, setPosition] = useState({ x: map?.spawn.x ?? 1180, y: map?.spawn.y ?? 1425 });
  const [quests, setQuests] = useState<QuestSummary | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<SeasonEvent[]>([]);
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState<string | null>(null);
  const [journey, setJourney] = useState<ActiveJourney | null>(null);
  const [journeyBusy, setJourneyBusy] = useState(false);
  const [journeyFeedback, setJourneyFeedback] = useState<{ wrong: boolean; text: string } | null>(null);
  const [journeyComplete, setJourneyComplete] = useState<{ score: number; xp: number; badges: string[]; chartHref: string; title: string; wrongTurns: number; spent: number } | null>(null);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [reportMessage, setReportMessage] = useState<ChatMessage | null>(null);
  const [reportReason, setReportReason] = useState('Harassment or hate');
  const [reportBusy, setReportBusy] = useState(false);
  const [timetable, setTimetable] = useState<{ active: TimetableSession | null; today: TimetableSession[] } | null>(null);
  const [world, setWorld] = useState<WorldState | null>(null);
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [lectureResult, setLectureResult] = useState<{ session: TimetableSession; xp: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [npcs, setNpcs] = useState<AmbientNpc[]>([]);
  const [selectedNpc, setSelectedNpc] = useState<AmbientNpc | null>(null);
  const [npcReply, setNpcReply] = useState<{ topic: string; text: string; xp: number; firstTime: boolean } | null>(null);
  const [npcBusy, setNpcBusy] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hospitalIntroOpen, setHospitalIntroOpen] = useState(true);
  const previousZoneRef = useRef<string | null>(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const activeItem = selectedZone ?? zone;
  const progress = levelProgress(profile?.xp ?? 0);
  const announcementsVisible = announcements.filter((item) => item.id !== dismissedAnnouncement);
  const currentActiveSession = timetable?.active && timetable.active.zoneId === currentZoneId ? timetable.active : null;
  const hasActiveSessionHere = Boolean(currentActiveSession);
  const canAct = Boolean(activeItem && zone?.id === activeItem.id);
  const seasonNow = events[0] ?? null;
  const playerMood = profile ? moodFor(profile) : { label: 'New arrival', emoji: '🌱', tone: 'bg-lime', thought: 'Where do I start?' };
  const moodlets = profile ? moodletsFor(profile) : [];
  const zoneNpcs = activeItem ? npcs.filter((npc) => npc.zoneId === activeItem.id) : [];
  const currentRoomNpcs = currentZoneId ? npcs.filter((npc) => npc.zoneId === currentZoneId) : [];
  const nearbyNpcs = npcs.filter((npc) => Math.hypot(npc.x - position.x, npc.y - position.y) < 300).slice(0, 4);
  const hospitalPulse = activeItem && (activeItem.interior || ['luth-ae', 'outpatient-clinic', 'records-registration', 'cashier', 'main-lab', 'pharmacy', 'wards', 'radiology'].includes(activeItem.id)) ? {
    waiting: npcs.filter((npc) => npc.zoneId === activeItem.id && (npc.kind === 'patient' || npc.kind === 'relative')).length,
    staff: npcs.filter((npc) => npc.zoneId === activeItem.id && npc.kind === 'staff').length,
    total: npcs.filter((npc) => npc.zoneId === activeItem.id).length,
  } : null;

  const loadQuests = useCallback(async () => {
    try {
      const data = await api.get<QuestSummary>('/gamification');
      setQuests(data);
    } catch {
      /* non-critical */
    }
  }, []);

  const loadActiveJourney = useCallback(async () => {
    try {
      const data = await api.get<JourneyApiResponse>('/journeys/active');
      if (data.active && data.run && data.scenario && data.currentStep) {
        setJourney({ run: data.run, scenario: data.scenario, currentStep: data.currentStep, progress: data.progress! });
        const targetId = data.currentStep.targetZoneIds?.[0];
        if (targetId) setTargetZone(targetId);
      } else {
        setJourney(null);
      }
    } catch {
      /* offline or no journey */
    }
  }, [setTargetZone]);

  useEffect(() => {
    void loadQuests();
    void loadActiveJourney();
    api.get<Announcement[]>('/content/announcements').then(setAnnouncements).catch(() => undefined);
    api.get<SeasonEvent[]>('/content/events').then(setEvents).catch(() => undefined);
    api.get<AmbientNpc[]>('/content/npcs').then(setNpcs).catch(() => undefined);
    const loadWorld = () => api.get<WorldState>('/content/world-state').then(setWorld).catch(() => undefined);
    void loadWorld();
    const worldTimer = window.setInterval(loadWorld, 60_000);
    if (profile?.mode === 'student') {
      api
        .get<{ active: TimetableSession | null; today: TimetableSession[] }>('/student/timetable')
        .then(setTimetable)
        .catch(() => undefined);
    }
    return () => window.clearInterval(worldTimer);
  }, [loadQuests, loadActiveJourney, profile?.mode]);

  useEffect(() => {
    const zoneParam = params.get('zone');
    if (zoneParam && map?.locations.some((location) => location.id === zoneParam)) {
      setTargetZone(zoneParam);
      setSelectedZone(map.locations.find((location) => location.id === zoneParam) ?? null);
      setParams((next) => {
        next.delete('zone');
        return next;
      }, { replace: true });
    }
  }, [params, map, setParams, setTargetZone]);

  useEffect(() => {
    if (!journey?.currentStep) return;
    const targetId = journey.currentStep.targetZoneIds?.[0];
    if (targetId) setTargetZone(targetId);
  }, [journey?.currentStep?.id, journey, setTargetZone]);

  const handleZoneChange = useCallback(
    (location: MapLocation | null) => {
      const previous = previousZoneRef.current;
      previousZoneRef.current = location?.id ?? null;
      setZone(location);
      setCurrentZone(location?.id ?? null);
      if (location) {
        setSelectedZone((current) => (!current || current.id === previous ? location : current));
      }
    },
    [setCurrentZone],
  );

  const handleSelectZone = useCallback((location: MapLocation) => {
    setSelectedZone(location);
    setPanelTab('zone');
    if (window.innerWidth < 1280) setMobilePanelOpen(true);
  }, []);

  const handlePosition = useCallback(
    (point: { x: number; y: number }) => {
      setPosition(point);
      if (realtime.connected) realtime.sendPosition(point.x, point.y);
    },
    [realtime],
  );

  const doAction = async (type: string) => {
    if (!activeItem || !canAct) return;
    setActionBusy(type);
    try {
      const result = await api.post<{ profile: PlayerProfile; message: string; xp: number; badges: string[]; levelledUp: boolean }>('/game/action', {
        type,
        zoneId: activeItem.id,
      });
      setProfile(result.profile);
      toast(result.message, 'success', `+${result.xp} XP${result.badges.length ? ` · badge: ${result.badges.join(', ')}` : ''}`);
      void loadQuests();
    } catch (error) {
      toast('Action blocked', 'error', errorMessage(error));
    } finally {
      setActionBusy(null);
    }
  };

  const submitJourney = async (payload: { stepId: string; zoneId?: string; choiceId?: string; note?: string }) => {
    if (!journey) return;
    setJourneyBusy(true);
    setJourneyFeedback(null);
    try {
      const result = await api.post<any>(`/journeys/runs/${journey.run.id}/step`, payload);
      if (result.wrong) {
        setJourneyFeedback({ wrong: true, text: result.feedback });
        if (result.run) setJourney((current) => (current ? { ...current, run: result.run } : current));
        toast('Wrong turn logged', 'warning', result.feedback);
        return;
      }
      setJourneyFeedback({ wrong: false, text: result.feedback });
      if (result.completed) {
        setJourneyComplete({
          score: result.score ?? 0,
          xp: result.awards?.xp ?? 0,
          badges: result.awards?.badges ?? [],
          chartHref: `/journeys/${journey.scenario.id}/guide`,
          title: journey.scenario.title,
          wrongTurns: result.run.wrongTurns,
          spent: result.run.spent,
        });
        setJourney(null);
        setTargetZone(null);
        await refreshProfile();
        void loadQuests();
      } else if (result.nextStep) {
        setJourney((current) =>
          current
            ? {
                ...current,
                run: result.run,
                currentStep: result.nextStep,
                progress: { current: current.progress.current + 1, total: current.progress.total },
              }
            : current,
        );
        const nextTarget = result.nextStep.targetZoneIds?.[0];
        if (nextTarget) setTargetZone(nextTarget);
        toast(`Stop ${(journey.progress.current ?? 0) + 1} complete`, 'success', result.feedback);
      }
    } catch (error) {
      toast('Journey step failed', 'error', errorMessage(error));
    } finally {
      setJourneyBusy(false);
    }
  };

  const abandonJourney = async () => {
    if (!journey) return;
    if (!window.confirm('Abandon this journey? Your progress for this run will be lost.')) return;
    try {
      await api.post(`/journeys/runs/${journey.run.id}/abandon`);
      setJourney(null);
      setTargetZone(null);
      toast('Journey abandoned', 'info');
      await refreshProfile();
    } catch (error) {
      toast('Could not abandon', 'error', errorMessage(error));
    }
  };

  const claimQuest = async (id: string) => {
    try {
      const result = await api.post<{ profile: PlayerProfile; claimed: { xp: number }; badges: string[] }>(`/gamification/quests/${id}/claim`);
      setProfile(result.profile);
      toast(`Quest claimed · +${result.claimed.xp} XP`, 'success', result.badges.length ? `Badge: ${result.badges.join(', ')}` : undefined);
      await loadQuests();
    } catch (error) {
      toast('Claim failed', 'error', errorMessage(error));
    }
  };

  const report = async () => {
    if (!reportMessage) return;
    setReportBusy(true);
    try {
      await api.post('/social/reports', { messageId: reportMessage.id, reason: reportReason });
      toast('Report sent', 'success', 'A moderator can review the message. You can also block the player from Social.');
      setReportMessage(null);
    } catch (error) {
      toast('Report failed', 'error', errorMessage(error));
    } finally {
      setReportBusy(false);
    }
  };

  const checkIn = async () => {
    if (!currentActiveSession || !currentZoneId) return;
    setCheckInBusy(true);
    try {
      const result = await api.post<{ profile: PlayerProfile; session: TimetableSession; xp: number; badges: string[] }>('/student/attendance', {
        sessionId: currentActiveSession.id,
        zoneId: currentZoneId,
      });
      setProfile(result.profile);
      setLectureResult({ session: currentActiveSession, xp: result.xp });
      toast('Attendance recorded', 'success', `+${result.xp} XP. Try the lecture sprint for a knowledge bonus.`);
      void loadQuests();
    } catch (error) {
      toast('Check-in failed', 'error', errorMessage(error));
    } finally {
      setCheckInBusy(false);
    }
  };

  const startLectureSprint = async (session: TimetableSession) => {
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', {
        mode: 'practical',
        courseCode: session.courseCode,
        count: 3,
      });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (error) {
      toast('Could not start sprint', 'error', errorMessage(error));
    }
  };

  const startDissectionBench = async () => {
    try {
      const attempt = await api.post<{ id: string }>('/quiz/start', { mode: 'practical', courseCode: 'ANA101', count: 5 });
      navigate(`/quiz/play/${attempt.id}`);
    } catch (error) {
      toast('Could not open dissection bench', 'error', errorMessage(error));
    }
  };

  const talkToNpc = async (npc: AmbientNpc, topicId: string, topicLabel: string) => {
    setNpcBusy(true);
    setNpcReply(null);
    try {
      const result = await api.post<NpcTalkResult>('/game/npc-talk', { npcId: npc.id, topicId });
      setProfile(result.profile);
      setNpcReply({ topic: topicLabel, text: result.response, xp: result.xpAwarded, firstTime: result.firstTime });
      if (result.xpAwarded > 0) {
        toast(`+${result.xpAwarded} XP — conversation logged`, 'success', `You spoke with ${npc.name}.`);
        void loadQuests();
      }
    } catch (error) {
      toast('Conversation blocked', 'error', errorMessage(error));
    } finally {
      setNpcBusy(false);
    }
  };

  const chooseNpc = (npc: AmbientNpc) => {
    setSelectedNpc(npc);
    setNpcReply(null);
    setPanelTab('zone');
  };

  const openHospital = () => {
    setTargetZone('outpatient-clinic');
    setSelectedZone(map?.locations.find((location) => location.id === 'outpatient-clinic') ?? null);
    setPanelTab('zone');
    setMobilePanelOpen(true);
    toast('Hospital route set', 'info', 'Walk into the cutaway OPD room with WASD or tap the ground, then talk to the fictional staff and patients.');
  };

  const zoneActions = useMemo(() => {
    if (!activeItem) return [];
    return QUICK_ACTIONS.filter((action) => (activeItem.actions ?? []).includes(action));
  }, [activeItem]);

  if (!profile || !map) return null;

  return (
    <div className="relative bg-cream">
      <div className="mx-auto max-w-[1800px]">
        <div className="border-b-2 border-ink bg-paper px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border-2 border-ink bg-forest px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-cream">
                {WEEKDAY_SHORT[profile.clock.weekday]} · D{profile.clock.day} · {String(profile.clock.hour).padStart(2, '0')}:{String(profile.clock.minute).padStart(2, '0')}
              </span>
              <span className="chip bg-sun">{profile.clock.season}</span>
              {profile.mode !== 'student' && <button onClick={openHospital} className="flex items-center gap-1 border-2 border-ink bg-lime px-2 py-1 text-[9px] font-bold uppercase shadow-brut-sm hover:bg-sun"><HeartPulse className="h-3 w-3" /> Hospital mode</button>}
              {seasonNow && <span className="hidden items-center gap-1 text-[9px] font-bold uppercase text-orange sm:flex"><Sparkles className="h-3 w-3" /> {seasonNow.title}</span>}
              <span className="hidden items-center gap-1 text-[9px] font-semibold text-ink/45 md:flex"><Users className="h-3 w-3" /> {realtime.online} online</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex items-center gap-1 border border-ink/20 bg-cream px-2 py-1 font-mono text-[10px] font-bold"><Wallet className="h-3 w-3" /> {formatGameNaira(profile.money)}</span>
              <span className="flex items-center gap-1 border border-ink/20 bg-cream px-2 py-1 font-mono text-[10px] font-bold"><Zap className="h-3 w-3" /> {profile.xp} XP</span>
              <span className="hidden items-center gap-1 border border-ink/20 bg-lime px-2 py-1 font-mono text-[10px] font-bold sm:flex">Lv {profile.level}</span>
              <button onClick={() => setHelpOpen(true)} className="border border-ink/20 bg-paper p-1 text-ink/50 hover:bg-sun" aria-label="Map help"><Info className="h-3.5 w-3.5" /></button>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="font-mono text-[8px] uppercase text-ink/35">Lv {progress.level}</span>
            <ProgressBar value={progress.percent} className="h-1.5 flex-1" tone="lime" />
            <span className="font-mono text-[8px] text-ink/35">{progress.percent}%</span>
          </div>
        </div>

        {announcementsVisible.length > 0 && (
          <div className="flex items-center gap-2 border-b-2 border-ink bg-lime px-3 py-1.5">
            <span className="border border-ink bg-paper px-1 font-mono text-[8px] font-bold uppercase">Notice</span>
            <p className="min-w-0 flex-1 truncate text-[10px] font-semibold">{announcementsVisible[0].title}: {announcementsVisible[0].body}</p>
            <button onClick={() => setDismissedAnnouncement(announcementsVisible[0].id)} aria-label="Dismiss announcement"><X className="h-3.5 w-3.5" /></button>
          </div>
        )}

        {world && (
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink px-3 py-1.5 text-[10px]" style={{ background: world.event.accent }}>
            <span className="border border-ink bg-paper px-1 font-mono text-[8px] font-bold uppercase">Campus event</span>
            <p className="min-w-0 flex-1 truncate font-semibold">{world.event.title} — {world.event.effectNote}</p>
            {world.event.kind === 'surprise-quiz' && profile.mode === 'student' && <Link to="/quiz" className="whitespace-nowrap border border-ink bg-night px-1.5 py-0.5 font-bold uppercase text-cream">Claim quiz bonus</Link>}
            <span className="hidden font-mono text-[8px] uppercase text-ink/40 sm:inline">rotates {new Date(world.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}

        {profile.mode !== 'student' && hospitalIntroOpen && (
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink bg-gradient-to-r from-mint/70 via-paper to-sun/50 px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-lime"><HeartPulse className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs uppercase">Hospital mode · sample Nigerian hospital life</p>
              <p className="text-[10px] leading-snug text-ink/55">A crowded, cutaway OPD with fictional records staff, nurses, doctors, patients and relatives. Tap any character to talk. Every detail is sample content — verify real LUTH routes and rules with staff.</p>
            </div>
            <Button size="sm" variant="sun" onClick={openHospital} iconLeft={<Compass className="h-3.5 w-3.5" />}>Route me to OPD</Button>
            <button onClick={() => setHospitalIntroOpen(false)} className="p-1 text-ink/40 hover:text-ink" aria-label="Dismiss hospital mode intro"><X className="h-4 w-4" /></button>
          </div>
        )}

        <div className="relative flex flex-col xl:h-[calc(100vh-160px)] xl:min-h-[600px] xl:flex-row">
          {world?.event.kind === 'rain' && <div className="rain-overlay pointer-events-none absolute inset-0 z-[5]" aria-hidden />}
          {world?.effects.darkOverlay && <div className="pointer-events-none absolute inset-0 z-[5] bg-[#071126]/20" aria-hidden />}
          <section className="relative flex min-h-[58dvh] flex-1 flex-col xl:min-h-0">
            <div className="relative min-h-[380px] flex-1">
              <CampusCanvas
                map={map}
                selfName={profile.displayName}
                selfAvatar={profile.avatar}
                players={Object.values(realtime.players).filter((player) => !profile.blockedUserIds.includes(player.userId))}
                npcs={npcs}
                selectedNpcId={selectedNpc?.id ?? null}
                thought={playerMood.thought}
                zoom={zoom}
                startPoint={profile.mode === 'patient' ? { x: 2050, y: 426 } : undefined}
                targetZoneId={targetZoneId}
                hour={profile.clock.hour}
                level={profile.level}
                movementMultiplier={world?.effects.movementMultiplier ?? 1}
                lowBandwidth={profile.settings.lowBandwidth}
                onZoneChange={handleZoneChange}
                onPlayerPosition={handlePosition}
                onSelectZone={handleSelectZone}
                onSelectNpc={chooseNpc}
                className="absolute inset-0"
              />

              {/* Need meters overlay */}
              <div className="pointer-events-none absolute left-2 top-2 z-10 hidden max-w-[270px] rounded-2xl border-2 border-ink bg-paper/95 p-2 shadow-brut-sm backdrop-blur-sm sm:block">
                <div className="mb-2 flex items-center gap-2 border-b border-ink/15 pb-1.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-lime text-base">{playerMood.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[7px] uppercase tracking-[0.14em] text-ink/40">Current mood</p>
                    <p className="text-[11px] font-bold">{playerMood.label} <span className="font-mono text-[7px] font-normal text-ink/35">· {npcs.length} fictional characters in the world</span></p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-x-3 gap-y-1">
                  {[
                    ['Hunger', profile.needs.hunger, '🍲'],
                    ['Energy', profile.needs.energy, '⚡'],
                    ['Hygiene', profile.needs.hygiene, '🚿'],
                    ['Bladder', profile.needs.bladder, '🚻'],
                    ['Fun', profile.needs.fun, '🎶'],
                    ['Social', profile.needs.social, '💬'],
                  ].map(([label, value, icon]) => (
                    <div key={String(label)}>
                      <div className="flex items-center justify-between font-mono text-[7px] uppercase tracking-wider text-ink/45">
                        <span>{icon} {label}</span>
                        <span className={needsTone(Number(value))}>{Math.round(Number(value))}</span>
                      </div>
                      <div className="mt-0.5 h-1 bg-cream">
                        <div className={cn('h-full', Number(value) <= 20 ? 'bg-danger' : Number(value) <= 45 ? 'bg-orange' : 'bg-forest')} style={{ width: `${value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-ink/15 pt-1 font-mono text-[7px] uppercase text-ink/40">
                  <span>Stress {Math.round(profile.vitals.stress)}</span>
                  <span>Health {Math.round(profile.vitals.health)}</span>
                  <span>🔥 {profile.streakCount}d</span>
                </div>
                {moodlets.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1 border-t border-ink/15 pt-1.5">
                    {moodlets.slice(0, 4).map((moodlet) => <span key={moodlet} className="rounded-full border border-ink/25 bg-paper px-1.5 py-0.5 text-[7px] font-bold">{moodlet}</span>)}
                  </div>
                )}
              </div>

              {/* Mini map */}
              <div className="pointer-events-none absolute right-2 top-2 z-10 hidden w-[150px] rounded-2xl border-2 border-ink bg-paper p-1 shadow-brut-sm md:block">
                <div className="h-[92px] border border-ink">
                  <MiniMap map={map} x={position.x} y={position.y} targetZoneId={targetZoneId} currentZoneId={currentZoneId} />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-[7px] uppercase text-ink/40">Mini map</span>
                  <button onClick={() => setHelpOpen(true)} className="pointer-events-auto text-[7px] font-bold uppercase underline">Help</button>
                </div>
              </div>

              {/* Current zone prompt */}
              <div className="absolute bottom-2 left-1/2 z-10 w-[calc(100%-1rem)] max-w-sm -translate-x-1/2 rounded-2xl border-2 border-ink bg-paper/95 p-2 shadow-brut-sm backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-lime">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[7px] uppercase tracking-[0.14em] text-ink/40">You are near</p>
                    <p className="truncate text-xs font-bold">{zone?.name ?? 'Open campus'}</p>
                  </div>
                  {zone && (
                    <Button
                      size="sm"
                      variant="dark"
                      className="h-7 px-2 text-[9px]"
                      onClick={() => {
                        setSelectedZone(zone);
                        setPanelTab('zone');
                        setMobilePanelOpen(true);
                      }}
                    >
                      Open
                    </Button>
                  )}
                  {!zone && <span className="text-[9px] text-ink/35">Tap a building</span>}
                </div>
              </div>

              {/* Emote bar */}
              <div className="absolute bottom-16 right-2 z-10 flex flex-col gap-1 xl:bottom-2">
                {[
                  ['wave', '👋'],
                  ['clap', '👏'],
                  ['heart', '❤️'],
                  ['book', '📖'],
                  ['run', '🏃'],
                ].map(([emote, emoji]) => (
                  <button
                    key={emote}
                    onClick={() => realtime.sendEmote(emote)}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-ink bg-paper/90 text-sm shadow-brut-sm hover:bg-lime"
                    aria-label={`Send ${emote} emote`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Life-sim camera + cast controls */}
              <div className="absolute right-2 top-[146px] z-10 flex flex-col gap-1">
                <button onClick={() => setZoom((value) => Math.min(1.7, value + 0.15))} className="h-7 w-7 rounded-full border border-ink bg-paper/95 shadow-brut-sm hover:bg-lime" aria-label="Zoom in"><Plus className="mx-auto h-3.5 w-3.5" /></button>
                <button onClick={() => setZoom((value) => Math.max(0.65, value - 0.15))} className="h-7 w-7 rounded-full border border-ink bg-paper/95 shadow-brut-sm hover:bg-lime" aria-label="Zoom out"><Minus className="mx-auto h-3.5 w-3.5" /></button>
              </div>
              <div className="absolute left-2 bottom-16 z-10 flex items-center gap-1 rounded-full border border-ink/30 bg-paper/90 px-2 py-1 shadow-sm backdrop-blur-sm sm:bottom-2">
                <Users className="h-3 w-3 text-forest" />
                <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-ink/55">{npcs.length} characters · tap a person</span>
              </div>

              {!realtime.connected && (
                <div className="absolute right-2 top-28 z-10 max-w-[180px] border border-danger bg-paper/95 p-1.5 text-[8px] font-semibold text-danger shadow-sm">
                  Multiplayer offline. Map still works; chat and live players are paused.
                </div>
              )}
            </div>

            {/* Mobile panel */}
            <div className="border-t-2 border-ink bg-paper xl:hidden">
              <div className="flex items-center justify-between border-b border-ink/20 px-2 py-1.5">
                <Tabs
                  tabs={[
                    { id: 'zone', label: 'Zone' },
                    { id: 'chat', label: 'Chat' },
                    { id: 'quests', label: 'Quests' },
                  ]}
                  active={panelTab}
                  onChange={(id) => {
                    setPanelTab(id as PanelTab);
                    setMobilePanelOpen(true);
                  }}
                />
                <button onClick={() => setMobilePanelOpen((value) => !value)} className="ml-2 text-[9px] font-bold uppercase underline">
                  {mobilePanelOpen ? 'Hide' : 'Show'}
                </button>
              </div>
              {mobilePanelOpen && (
                <div className="max-h-[320px] overflow-y-auto">
                  <PanelContent
                    tab={panelTab}
                    playerLevel={profile.level}
                    activeItem={activeItem}
                    canAct={canAct}
                    zone={zone}
                    zoneActions={zoneActions}
                    actionBusy={actionBusy}
                    doAction={doAction}
                    setTargetZone={setTargetZone}
                    journey={journey}
                    currentZoneId={currentZoneId}
                    zoneName={zone?.name ?? ''}
                    journeyBusy={journeyBusy}
                    journeyFeedback={journeyFeedback}
                    submitJourney={submitJourney}
                    abandonJourney={abandonJourney}
                    quests={quests}
                    claimQuest={claimQuest}
                    messages={realtime.messages}
                    typing={realtime.typing}
                    connected={realtime.connected}
                    online={realtime.online}
                    onSend={realtime.sendChat}
                    onTyping={realtime.sendTyping}
                    onReport={setReportMessage}
                    onOpenGuide={() => navigate(`/journeys/${journey?.scenario.id}/guide`)}
                    zoneNpcs={zoneNpcs}
                    nearbyNpcs={nearbyNpcs}
                    hospitalPulse={hospitalPulse}
                    onTalkNpc={chooseNpc}
                    hasActiveSessionHere={hasActiveSessionHere}
                    activeSession={currentActiveSession}
                    checkIn={checkIn}
                    checkInBusy={checkInBusy}
                    startSprint={() => currentActiveSession && startLectureSprint(currentActiveSession)}
                    dissection={currentZoneId === 'anatomy-dissection'}
                    startDissection={startDissectionBench}
                  />
                </div>
              )}
            </div>
          </section>

          {/* Desktop side panel */}
          <aside className="hidden w-[370px] shrink-0 flex-col border-l-2 border-ink bg-paper xl:flex">
            <div className="sim-life-card m-2 mb-0 flex items-center gap-2 rounded-2xl border-2 border-ink bg-gradient-to-r from-lime/70 via-paper to-mint p-2.5">
              <div className="relative">
                <Avatar avatar={profile.avatar} portrait={localPortrait} size={46} online={realtime.connected} frame />
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-sun text-[9px]">{playerMood.emoji}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm uppercase leading-tight">{profile.displayName}</p>
                <p className="font-mono text-[8px] uppercase tracking-wider text-ink/45">{playerMood.label} · {currentRoomNpcs.length} in this room</p>
                <div className="mt-1 flex flex-wrap gap-1">{moodlets.slice(0, 3).map((moodlet) => <span key={moodlet} className="rounded-full bg-paper/80 px-1.5 py-0.5 text-[7px] font-bold">{moodlet}</span>)}</div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink bg-lime text-[9px] font-bold">✦</span>
            </div>
            <Tabs
              tabs={[
                { id: 'zone', label: 'Zone & actions' },
                { id: 'chat', label: 'Campus chat' },
                { id: 'quests', label: 'Quests' },
              ]}
              active={panelTab}
              onChange={(id) => setPanelTab(id as PanelTab)}
            />
            <div className="min-h-0 flex-1 overflow-y-auto">
              {journey && panelTab === 'zone' && (
                <JourneyPanel
                  journey={journey}
                  currentZoneId={currentZoneId}
                  currentZoneName={zone?.name ?? ''}
                  busy={journeyBusy}
                  feedback={journeyFeedback}
                  onSubmit={submitJourney}
                  onAbandon={abandonJourney}
                  onSetWaypoint={(id) => setTargetZone(id)}
                  onOpenGuide={() => navigate(`/journeys/${journey.scenario.id}/guide`)}
                />
              )}
              {panelTab === 'zone' && (
                <div className="p-3">
                  {activeItem ? (
                    <ZoneInfo
                      item={activeItem}
                      playerLevel={profile.level}
                      isCurrent={zone?.id === activeItem.id}
                      onSetWaypoint={() => setTargetZone(activeItem.id)}
                      actions={zoneActions}
                      canAct={canAct}
                      doAction={doAction}
                      actionBusy={actionBusy}
                      hasActiveSessionHere={hasActiveSessionHere}
                      activeSession={currentActiveSession}
                      checkIn={checkIn}
                      checkInBusy={checkInBusy}
                      startSprint={() => currentActiveSession && startLectureSprint(currentActiveSession)}
                      dissection={currentZoneId === 'anatomy-dissection'}
                      startDissection={startDissectionBench}
                      onJourneys={() => navigate('/journeys')}
                      zoneNpcs={zoneNpcs}
                      nearbyNpcs={nearbyNpcs}
                      hospitalPulse={hospitalPulse}
                      onTalkNpc={chooseNpc}
                    />
                  ) : (
                    <div className="border-2 border-dashed border-ink/20 p-4 text-center text-xs text-ink/45">
                      Tap a building or walk close to a zone to see what you can do. Use WASD/arrows or tap the ground.
                    </div>
                  )}
                </div>
              )}
              {panelTab === 'chat' && (
                <ChatPanel
                  messages={realtime.messages}
                  typing={realtime.typing}
                  connected={realtime.connected}
                  online={realtime.online}
                  onSend={realtime.sendChat}
                  onTyping={realtime.sendTyping}
                  onReport={setReportMessage}
                  blockedUserIds={profile.blockedUserIds}
                />
              )}
              {panelTab === 'quests' && <QuestsPanel data={quests} onClaim={claimQuest} />}
            </div>
            <div className="border-t-2 border-ink bg-cream px-3 py-2">
              <p className="text-[8px] leading-relaxed text-ink/40">
                {MONEY_NOTICE} Routes are sample data; verify with official sources.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="How to move">
        <div className="space-y-3 text-sm">
          <p><strong>Desktop:</strong> WASD or arrow keys. Tap the map to walk to a point. Tap a building to inspect it and route to the entrance.</p>
          <p><strong>Mobile:</strong> tap the ground to walk, tap a building for details. The camera follows your avatar.</p>
          <p><strong>Waypoints:</strong> a lime dashed line appears when a waypoint is set. It routes around buildings.</p>
          <p><strong>Interact:</strong> walk close to a building entrance; its zone panel opens. Actions only work when you are physically at that zone.</p>
          <div className="border-2 border-ink bg-sun/60 p-3 text-xs">
            The map is an editable sample layout. It does not describe real room numbers or official patient routes. Ask staff if lost in real life.
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(selectedNpc)} onClose={() => { setSelectedNpc(null); setNpcReply(null); }} title="Life-sim conversation" width="max-w-lg">
        {selectedNpc && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-gradient-to-r from-lime/60 via-paper to-sun/50 p-3">
              <Avatar avatar={selectedNpc.avatar} size={62} frame />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="rounded-full border border-ink bg-paper px-1.5 py-0.5 font-mono text-[7px] font-bold uppercase">{selectedNpc.kind}</span>
                  <span className="rounded-full border border-ink/20 bg-lime px-1.5 py-0.5 font-mono text-[7px] font-bold uppercase">fictional</span>
                </div>
                <p className="mt-1 font-display text-lg uppercase leading-tight">{selectedNpc.name}</p>
                <p className="font-mono text-[8px] uppercase tracking-wider text-ink/45">{selectedNpc.role}</p>
              </div>
              <span className="text-2xl">{NPC_MOOD_EMOJI[selectedNpc.mood] ?? '🙂'}</span>
            </div>
            <div className="rounded-2xl border border-ink/20 bg-cream p-3 text-[12px] leading-relaxed text-ink/70">
              “{selectedNpc.greeting}”
            </div>
            {npcReply && (
              <div className="rounded-2xl border-2 border-forest bg-mint/60 p-3">
                <p className="font-mono text-[8px] font-bold uppercase tracking-wider text-forest">{npcReply.topic} {npcReply.xp > 0 ? `· +${npcReply.xp} XP` : '· already explored'}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/75">{npcReply.text}</p>
              </div>
            )}
            <div>
              <p className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ink/45">Ask something</p>
              <div className="space-y-1.5">
                {selectedNpc.topics.map((topic) => (
                  <button key={topic.id} disabled={npcBusy} onClick={() => void talkToNpc(selectedNpc, topic.id, topic.label)} className="flex w-full items-center gap-2 rounded-xl border-2 border-ink bg-paper p-2 text-left text-[11px] leading-snug hover:bg-lime/50 disabled:opacity-50">
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-forest" />
                    <span className="min-w-0 flex-1">{topic.label}</span>
                    <span className="rounded-full bg-sun px-1.5 py-0.5 font-mono text-[7px] font-bold">+{topic.xp} XP</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="rounded-xl border border-sun bg-sun/30 p-2 text-[9px] leading-relaxed text-ink/55">This is a fictional character in an educational scene. No real patient data is used. Hospital processes, fees, rules and routes may differ from this sample.</p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(reportMessage)} onClose={() => setReportMessage(null)} title="Report a chat message">
        <div className="space-y-3">
          <div className="border-2 border-ink bg-cream p-2 text-xs">{reportMessage?.text}</div>
          <label className="block">
            <span className="label">Reason</span>
            <select className="input" value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
              {['Harassment or hate', 'Threats or safety concern', 'Spam or scam', 'Sexual content', 'Sharing personal data', 'Other'].map((reason) => <option key={reason}>{reason}</option>)}
            </select>
          </label>
          <p className="text-[10px] text-ink/45">Moderators will review the message. You can also block the player from the Social page.</p>
          <div className="flex gap-2">
            <Button variant="danger" loading={reportBusy} onClick={report} iconLeft={<Flag className="h-4 w-4" />}>Send report</Button>
            <Button variant="ghost" onClick={() => setReportMessage(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(lectureResult)} onClose={() => setLectureResult(null)} title="Attendance recorded">
        {lectureResult && (
          <div className="space-y-3">
            <div className="border-2 border-ink bg-lime p-3">
              <p className="font-mono text-[9px] uppercase tracking-wider">Class checked in</p>
              <p className="mt-1 font-display text-lg uppercase">{lectureResult.session.courseCode} · {lectureResult.session.topic}</p>
              <p className="text-xs">+{lectureResult.xp} XP · attendance saved for this game day.</p>
            </div>
            <p className="text-xs text-ink/60">Lectures are mini-games in CMUL Life. Start a 3-question practical sprint linked to this course for a knowledge bonus.</p>
            <div className="flex gap-2">
              <Button onClick={() => void startLectureSprint(lectureResult.session)} iconLeft={<Zap className="h-4 w-4" />}>Start lecture sprint</Button>
              <Button variant="ghost" onClick={() => setLectureResult(null)}>Later</Button>
            </div>
            <p className="text-[9px] text-ink/40">Real attendance rules and venues may differ. Verify with official CMUL sources.</p>
          </div>
        )}
      </Modal>

      {journeyComplete && (
        <JourneySummaryModal
          open
          title={journeyComplete.title}
          score={journeyComplete.score}
          wrongTurns={journeyComplete.wrongTurns}
          spent={journeyComplete.spent}
          xp={journeyComplete.xp}
          badges={journeyComplete.badges}
          guideHref={journeyComplete.chartHref}
          onClose={() => setJourneyComplete(null)}
        />
      )}
    </div>
  );
}

function PanelContent(props: {
  tab: PanelTab;
  activeItem: MapLocation | null;
  playerLevel: number;
  canAct: boolean;
  zone: MapLocation | null;
  zoneActions: string[];
  actionBusy: string | null;
  doAction: (type: string) => void;
  setTargetZone: (id: string) => void;
  journey: ActiveJourney | null;
  currentZoneId: string | null;
  zoneName: string;
  journeyBusy: boolean;
  journeyFeedback: { wrong: boolean; text: string } | null;
  submitJourney: (payload: { stepId: string; zoneId?: string; choiceId?: string; note?: string }) => void;
  abandonJourney: () => void;
  quests: QuestSummary | null;
  claimQuest: (id: string) => Promise<void>;
  messages: ChatMessage[];
  typing: { displayName: string } | null;
  connected: boolean;
  online: number;
  onSend: (text: string) => boolean;
  onTyping: () => void;
  onReport: (message: ChatMessage) => void;
  onOpenGuide: () => void;
  zoneNpcs: AmbientNpc[];
  nearbyNpcs: AmbientNpc[];
  hospitalPulse: { waiting: number; staff: number; total: number } | null;
  onTalkNpc: (npc: AmbientNpc) => void;
  hasActiveSessionHere: boolean;
  activeSession: TimetableSession | null;
  checkIn: () => void;
  checkInBusy: boolean;
  startSprint: () => void;
  dissection: boolean;
  startDissection: () => void;
}) {
  const navigate = useNavigate();
  return (
    <>
      {props.journey && props.tab === 'zone' && (
        <JourneyPanel
          journey={props.journey}
          currentZoneId={props.currentZoneId}
          currentZoneName={props.zoneName}
          busy={props.journeyBusy}
          feedback={props.journeyFeedback}
          onSubmit={props.submitJourney}
          onAbandon={props.abandonJourney}
          onSetWaypoint={props.setTargetZone}
          onOpenGuide={props.onOpenGuide}
        />
      )}
      {props.tab === 'zone' && (
        <div className="p-3">
          {props.activeItem ? (
            <ZoneInfo
              item={props.activeItem}
              playerLevel={props.playerLevel}
              isCurrent={props.zone?.id === props.activeItem.id}
              onSetWaypoint={() => props.setTargetZone(props.activeItem!.id)}
              actions={props.zoneActions}
              canAct={props.canAct}
              doAction={props.doAction}
              actionBusy={props.actionBusy}
              hasActiveSessionHere={props.hasActiveSessionHere}
              activeSession={props.activeSession}
              checkIn={props.checkIn}
              checkInBusy={props.checkInBusy}
              startSprint={props.startSprint}
              dissection={props.dissection}
              startDissection={props.startDissection}
              onJourneys={() => navigate('/journeys')}
              zoneNpcs={props.zoneNpcs}
              nearbyNpcs={props.nearbyNpcs}
              hospitalPulse={props.hospitalPulse}
              onTalkNpc={props.onTalkNpc}
            />
          ) : (
            <p className="text-xs text-ink/45">Tap a building to inspect it.</p>
          )}
        </div>
      )}
      {props.tab === 'chat' && (
        <ChatPanel
          messages={props.messages}
          typing={props.typing}
          connected={props.connected}
          online={props.online}
          onSend={props.onSend}
          onTyping={props.onTyping}
          onReport={props.onReport}
          compact
        />
      )}
      {props.tab === 'quests' && <QuestsPanel data={props.quests} onClaim={props.claimQuest} />}
    </>
  );
}

function ZoneInfo({
  item,
  playerLevel,
  isCurrent,
  onSetWaypoint,
  actions,
  canAct,
  doAction,
  actionBusy,
  hasActiveSessionHere,
  activeSession,
  checkIn,
  checkInBusy,
  startSprint,
  dissection,
  startDissection,
  onJourneys,
  zoneNpcs,
  nearbyNpcs,
  hospitalPulse,
  onTalkNpc,
}: {
  item: MapLocation;
  playerLevel: number;
  isCurrent: boolean;
  onSetWaypoint: () => void;
  actions: string[];
  canAct: boolean;
  doAction: (type: string) => void;
  actionBusy: string | null;
  hasActiveSessionHere: boolean;
  activeSession: TimetableSession | null;
  checkIn: () => void;
  checkInBusy: boolean;
  startSprint: () => void;
  dissection: boolean;
  startDissection: () => void;
  onJourneys: () => void;
  zoneNpcs: AmbientNpc[];
  nearbyNpcs: AmbientNpc[];
  hospitalPulse: { waiting: number; staff: number; total: number } | null;
  onTalkNpc: (npc: AmbientNpc) => void;
}) {
  const locked = item.unlockLevel > playerLevel;
  const peopleToShow = (zoneNpcs.length ? zoneNpcs : nearbyNpcs).slice(0, 5);
  return (
    <div className="space-y-3">
      <div className="border-2 border-ink">
        <div className={cn('flex items-center gap-2 px-2.5 py-2', CATEGORY_TONE[item.category] ?? 'bg-paper')}>
          <div className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-paper/90"><MapPin className="h-4 w-4" /></div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm uppercase leading-tight">{item.name}</p>
            <p className="font-mono text-[8px] uppercase tracking-wider opacity-60">{item.category} · {isCurrent ? 'You are here' : 'Selected'}</p>
          </div>
        </div>
        <div className="p-2.5">
          <p className="text-[11px] leading-relaxed text-ink/65">{item.description}</p>
          <div className="mt-2 flex items-start gap-1.5 border border-sun bg-sun/30 p-1.5 text-[9px] leading-snug text-ink/55">
            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
            {item.verifyFlag}
          </div>
          {locked && (
            <div className="mt-2 border-2 border-ink bg-night p-2 text-[10px] font-bold uppercase text-lime">
              Locked · unlocks at level {item.unlockLevel}
            </div>
          )}
          <div className="mt-2 flex gap-1.5">
            <Button size="sm" variant={isCurrent ? 'ghost' : 'sun'} onClick={onSetWaypoint} iconLeft={<Target className="h-3.5 w-3.5" />}>
              {isCurrent ? 'Re-center waypoint' : 'Set waypoint'}
            </Button>
            {!isCurrent && !locked && <span className="self-center text-[9px] text-ink/35">Actions unlock when you arrive.</span>}
          </div>
        </div>
      </div>

      {hospitalPulse && !locked && (
        <div className="rounded-2xl border-2 border-ink bg-gradient-to-br from-sky/10 to-mint/70 p-3">
          <div className="flex items-center justify-between"><p className="flex items-center gap-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink/55"><HeartPulse className="h-3.5 w-3.5 text-danger" /> Hospital pulse</p><span className="rounded-full border border-ink/20 bg-paper px-1.5 py-0.5 font-mono text-[7px] uppercase">sample scene</span></div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl border border-ink/15 bg-paper/80 p-1.5"><p className="font-display text-lg leading-none">{hospitalPulse.waiting}</p><p className="font-mono text-[7px] uppercase tracking-wider text-ink/40">waiting</p></div>
            <div className="rounded-xl border border-ink/15 bg-paper/80 p-1.5"><p className="font-display text-lg leading-none">{hospitalPulse.staff}</p><p className="font-mono text-[7px] uppercase tracking-wider text-ink/40">staff</p></div>
            <div className="rounded-xl border border-ink/15 bg-paper/80 p-1.5"><p className="font-display text-lg leading-none">{hospitalPulse.total}</p><p className="font-mono text-[7px] uppercase tracking-wider text-ink/40">characters</p></div>
          </div>
          <p className="mt-1.5 text-[9px] leading-relaxed text-ink/45">A fictional composite of common Nigerian hospital waiting-room moments — not a live LUTH feed or official queue.</p>
        </div>
      )}

      {!locked && peopleToShow.length > 0 && (
        <div className="rounded-2xl border-2 border-ink bg-paper p-2">
          <div className="flex items-center justify-between"><p className="flex items-center gap-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink/55"><Users className="h-3.5 w-3.5" /> People here</p><span className="font-mono text-[7px] uppercase text-ink/35">tap to talk</span></div>
          <div className="mt-1.5 space-y-1">
            {peopleToShow.map((npc) => (
              <button key={npc.id} onClick={() => onTalkNpc(npc)} className="flex w-full items-center gap-2 rounded-xl border border-ink/15 bg-cream/60 p-1.5 text-left hover:bg-lime/40">
                <Avatar avatar={npc.avatar} size={30} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-bold">{npc.name}</span><span className="block truncate font-mono text-[7px] uppercase tracking-wider text-ink/40">{npc.role}</span></span>
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-forest" />
              </button>
            ))}
          </div>
          {zoneNpcs.length > 5 && <p className="mt-1 font-mono text-[7px] uppercase text-ink/35">+ {zoneNpcs.length - 5} more in the room</p>}
          <p className="mt-1 text-[8px] leading-relaxed text-ink/35">All characters are fictional. Never enter real patient information into a conversation.</p>
        </div>
      )}

      {!locked && hasActiveSessionHere && activeSession && (
        <div className="border-2 border-ink bg-sky p-2.5 text-white">
          <p className="font-mono text-[8px] uppercase tracking-wider text-white/70">Class in session</p>
          <p className="mt-1 text-xs font-bold">{activeSession.courseCode} · {activeSession.topic}</p>
          <p className="text-[9px] text-white/60">{activeSession.type} · {activeSession.startMinute / 60}:00–{activeSession.endMinute / 60}:00</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Button size="sm" variant="primary" loading={checkInBusy} onClick={checkIn}>Check in attendance</Button>
            <Button size="sm" variant="sun" onClick={startSprint} iconLeft={<Zap className="h-3.5 w-3.5" />}>Lecture sprint</Button>
          </div>
        </div>
      )}
      {!locked && dissection && (
        <div className="border-2 border-ink bg-plum p-2.5 text-white">
          <p className="font-mono text-[8px] uppercase tracking-wider text-white/70">Practical mini-game</p>
          <p className="mt-1 text-xs font-bold">Dissection bench · Anatomy spotter</p>
          <p className="text-[9px] text-white/60">Five timed anatomy prompts. Knowledge reward, no real dissection data.</p>
          <Button size="sm" variant="sun" className="mt-2" onClick={startDissection} iconLeft={<BookOpen className="h-3.5 w-3.5" />}>Start bench</Button>
        </div>
      )}

      {!locked && actions.length > 0 && (
        <div>
          <p className="eyebrow mb-1.5">Zone actions</p>
          <div className="grid grid-cols-2 gap-1.5">
            {actions.map((action) => (
              <button
                key={action}
                disabled={!canAct || Boolean(actionBusy)}
                onClick={() => doAction(action)}
                className={cn(
                  'flex items-center gap-1.5 border-2 border-ink p-2 text-left text-[10px] font-bold uppercase transition-colors',
                  canAct ? 'bg-lime hover:bg-sun' : 'cursor-not-allowed bg-cream opacity-45',
                )}
              >
                <span className="text-base">{ACTION_ICON[action]}</span>
                <span>{actionBusy === action ? 'Working…' : ACTION_LABEL[action]}</span>
              </button>
            ))}
          </div>
          {!canAct && <p className="mt-1 text-[9px] text-ink/35">Walk to this zone on the map to use its actions.</p>}
        </div>
      )}

      {!locked && (item.kind === 'clinical' || item.kind === 'support' || item.category === 'Outpatient') && (
        <div className="border-2 border-dashed border-ink/30 bg-cream p-2">
          <p className="text-[10px] font-bold uppercase">Wayfinding practice</p>
          <p className="mt-0.5 text-[9px] leading-relaxed text-ink/50">Use a fictional patient or visitor journey from here. Start from the Journey hub.</p>
          <Button size="sm" variant="dark" className="mt-1.5" onClick={onJourneys} iconRight={<ChevronRight className="h-3.5 w-3.5" />}>Open journeys</Button>
        </div>
      )}

      <div className="border border-ink/15 bg-cream p-2">
        <p className="text-[8px] leading-relaxed text-ink/40">{MONEY_NOTICE} Need help finding something? Use the public “Where do I go?” guide.</p>
        <Link to="/guide" className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold uppercase underline">Open searchable guide <ChevronRight className="h-3 w-3" /></Link>
      </div>
    </div>
  );
}

const NPC_MOOD_EMOJI: Record<string, string> = {
  content: '🙂',
  cheerful: '😄',
  busy: '💼',
  tired: '😴',
  worried: '😟',
  friendly: '😊',
  focused: '🧠',
  in_discomfort: '😣',
  calm: '😌',
};

function moodFor(profile: PlayerProfile): { label: string; emoji: string; tone: string; thought: string } {
  const hunger = profile.needs.hunger;
  const energy = profile.needs.energy;
  const bladder = profile.needs.bladder;
  const stress = profile.vitals.stress;
  const fun = profile.needs.fun;
  if (bladder < 22) return { label: 'Busting', emoji: '🚻', tone: 'bg-sun', thought: 'I need a restroom!' };
  if (hunger < 25) return { label: 'Starving', emoji: '🍲', tone: 'bg-orange', thought: 'Food. Now.' };
  if (energy < 25) return { label: 'Exhausted', emoji: '😴', tone: 'bg-plum text-white', thought: 'I need to rest.' };
  if (stress > 75) return { label: 'Overloaded', emoji: '😵', tone: 'bg-danger text-white', thought: 'This is too much.' };
  if (fun < 30) return { label: 'Restless', emoji: '🎶', tone: 'bg-sun', thought: 'I need a break.' };
  if (profile.needs.social < 30) return { label: 'Lonely', emoji: '💬', tone: 'bg-sky text-white', thought: 'I should talk to someone.' };
  if (profile.vitals.health < 45) return { label: 'Unwell', emoji: '🌡️', tone: 'bg-orange', thought: 'I need to take care of myself.' };
  return { label: 'Hustling', emoji: '🌱', tone: 'bg-lime', thought: profile.mode === 'student' ? 'Study, eat, rest. Repeat.' : 'One step at a time.' };
}

function moodletsFor(profile: PlayerProfile): string[] {
  const out: string[] = [];
  if (profile.needs.hunger < 35) out.push('🍲 Hungry');
  if (profile.needs.energy < 35) out.push('😴 Sleepy');
  if (profile.needs.hygiene < 35) out.push('🚿 Needs a wash');
  if (profile.needs.bladder < 35) out.push('🚻 Bathroom');
  if (profile.needs.fun < 35) out.push('🎶 Needs fun');
  if (profile.needs.social < 35) out.push('💬 Lonely');
  if (profile.vitals.stress > 65) out.push('😵 Stressed');
  if (profile.vitals.health < 55) out.push('🌡️ Unwell');
  if (profile.mode === 'student' && profile.vitals.knowledge < 25) out.push('📖 Study needed');
  if (out.length === 0) out.push('✨ Balanced');
  return out;
}
