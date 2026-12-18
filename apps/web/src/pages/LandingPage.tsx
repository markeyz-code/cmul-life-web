import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react';
import { MODE_BLURB, MODE_LABEL, type PlayerMode } from '@cmul/shared';
import { Logo, LogoMark } from '../components/Logo';
import { Button } from '../components/Button';
import { CampusPoster } from '../components/CampusPoster';
import { DisclaimerCard, SafetyBar } from '../components/ui';
import { useAuthStore } from '../store/auth';
import { api } from '../lib/api';

const modeCards: { mode: PlayerMode; icon: typeof BookOpen; tone: string; tag: string }[] = [
  { mode: 'student', icon: GraduationCap, tone: 'bg-[#B8F26B] text-[#07151D]', tag: 'MBBS pathway' },
  { mode: 'patient', icon: HeartPulse, tone: 'bg-[#FF9A78] text-[#07151D]', tag: 'Find the right clinic' },
  { mode: 'visitor', icon: Users, tone: 'bg-[#FFD166] text-[#07151D]', tag: 'Wards & visiting' },
  { mode: 'practitioner', icon: Stethoscope, tone: 'bg-[#D9B8FF] text-[#07151D]', tag: 'Shifts & handover' },
];

const pills = [
  { icon: Wifi, label: 'Low-bandwidth PWA' },
  { icon: ShieldCheck, label: 'No real patient data' },
  { icon: Wallet, label: 'Fictional Game Naira' },
];

export default function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [stats, setStats] = useState({ questions: 100, scenarios: 12, locations: 39, characters: 50 });

  useEffect(() => {
    api
      .get<{ questions: number; scenarios: number; locations: number; characters: number }>('/content/stats', { auth: false })
      .then(setStats)
      .catch(() => undefined);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SafetyBar />
      <header className="sticky top-[33px] z-40 px-3 pt-3 sm:px-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-[28px] border border-ink/10 bg-white/95 px-3 py-2.5 shadow-[0_20px_60px_rgba(0,0,0,.28)] backdrop-blur-xl sm:px-4">
          <Link to="/" aria-label="CMUL Life home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 text-xs font-semibold lg:flex">
            <a href="#modes" className="rounded-full px-3 py-2 text-ink/65 hover:bg-[#F3F7F2] hover:text-ink">Play modes</a>
            <a href="#how" className="rounded-full px-3 py-2 text-ink/65 hover:bg-[#F3F7F2] hover:text-ink">How it works</a>
            <Link to="/medilag" className="rounded-full px-3 py-2 text-ink/65 hover:bg-[#F3F7F2] hover:text-ink">Medilag story</Link>
            <Link to="/guide" className="rounded-full px-3 py-2 text-ink/65 hover:bg-[#F3F7F2] hover:text-ink">Public guide</Link>
            <Link to="/privacy" className="rounded-full px-3 py-2 text-ink/65 hover:bg-[#F3F7F2] hover:text-ink">Privacy</Link>
          </nav>
          {user ? (
            <Button size="sm" variant="lilac" onClick={() => navigate('/play')} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
              Back to campus
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="hidden rounded-full px-3 py-2 text-xs font-semibold text-ink/65 hover:text-ink sm:block">
                Log in
              </Link>
              <Button size="sm" variant="lilac" onClick={() => navigate('/login?mode=signup')} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                Sign up free
              </Button>
            </div>
          )}
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden px-4 pb-10 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
          <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-transparent blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -right-16 top-24 h-80 w-80 rounded-full bg-transparent blur-3xl" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.03fr_.97fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-ink/12 bg-[#F3F7F2] px-3 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/65 backdrop-blur-sm">Unofficial · sample world</span>
                <span className="rounded-full bg-[#D9B8FF] px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#07151D]">Idi-Araba edition</span>
              </div>
              <h1 className="mt-6 max-w-2xl font-display text-5xl font-bold leading-[0.94] tracking-[-0.055em] text-ink sm:text-6xl lg:text-7xl">
                Med school is hard.
                <br />
                Finding the ward
                <br />
                <span className="text-[#0B5D43]">shouldn&apos;t be.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">
                A multiplayer life-sim set in a sample CMUL / LUTH world. Survive lectures, dissection, queues,
                clinics, call duty, exams and the beautiful chaos of Idi-Araba. Learn the route, not just the cheat code.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button size="lg" variant="lilac" onClick={() => navigate(user ? '/play' : '/login?mode=signup')} iconRight={<Gamepad2 className="h-5 w-5" />}>
                  {user ? 'Continue playing' : 'Create your character'}
                </Button>
                <Button size="lg" variant="dark" onClick={() => navigate('/guide')} iconRight={<Compass className="h-5 w-5" />}>
                  Open wayfinding guide
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {pills.map((pill) => (
                  <span key={pill.label} className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-semibold text-ink/70 backdrop-blur-sm">
                    <pill.icon className="h-3.5 w-3.5 text-[#B8F26B]" /> {pill.label}
                  </span>
                ))}
              </div>
              <Link to="/medilag" className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-ink/70 underline decoration-white/30 underline-offset-4 hover:text-ink">
                The real Medilag story, with sources <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-[620px]">
              <div className="rounded-[34px] border border-ink/10 bg-white p-3 shadow-[0_30px_90px_rgba(0,0,0,.35)]">
                <div className="flex items-center justify-between gap-2 px-1.5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F3F7F2] px-3 py-1.5 text-[10px] font-bold text-ink/70">08:45 AM</span>
                    <span className="hidden rounded-full bg-[#F3F7F2] px-3 py-1.5 text-[10px] font-bold text-ink/55 sm:inline">CMUL · Idi-Araba</span>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-[#7BDC97] px-3 py-1.5 text-[10px] font-bold text-[#07151D]">
                    <Wallet className="h-3.5 w-3.5" /> ₲4,500
                  </span>
                </div>
                <div className="overflow-hidden rounded-[24px] border border-ink/10 bg-[#E8DCC2] p-2">
                  <CampusPoster />
                </div>
                <div className="flex items-center justify-between gap-3 px-1.5 pt-3">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {['#B8F26B', '#FFD166', '#FF9A78', '#D9B8FF'].map((color) => (
                        <span key={color} className="h-6 w-6 rounded-full border-2 border-[#0B1E28]" style={{ background: color }} />
                      ))}
                    </div>
                    <span className="text-[10px] text-ink/50">50 characters waiting</span>
                  </div>
                  <span className="rounded-full bg-[#D9B8FF] px-3 py-1.5 text-[10px] font-bold text-[#07151D]">Enter campus</span>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-2 rotate-2 rounded-2xl border border-ink/12 bg-white px-3 py-2 text-[10px] font-bold text-ink shadow-2xl sm:-right-5">
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#B8F26B]" /> Find your way</span>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-10 sm:px-6">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { value: stats.questions, label: 'sample questions' },
              { value: stats.scenarios, label: 'scenarios & stations' },
              { value: stats.characters, label: 'fictional characters' },
              { value: stats.locations, label: 'map zones' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[22px] border border-ink/10 bg-white p-4 backdrop-blur-sm">
                <p className="font-display text-3xl font-bold text-[#B8F26B]">{stat.value}</p>
                <p className="mt-1 text-[10px] font-semibold text-ink/55">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4 pb-8 sm:px-6" id="modes">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6F1FF]/70">Your life, your route</p>
                <h2 className="h2 mt-1 text-ink">Four ways into the same world.</h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-ink/65">
                One shared campus. Different pressures. Every mode teaches real-world wayfinding concepts through
                fictional scenarios and sample navigation data.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {modeCards.map((card) => (
                <Link
                  key={card.mode}
                  to={user ? '/play' : '/login?mode=signup'}
                  className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[28px] border border-ink/10 bg-white p-5 text-ink shadow-[0_20px_50px_rgba(0,0,0,.2)] transition-transform hover:-translate-y-1 hover:border-ink/12"
                >
                  <div className="flex items-start justify-between">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone}`}>
                      <card.icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <ChevronRight className="h-4 w-4 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-[#B8F26B]" />
                  </div>
                  <div className="mt-7">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.15em] text-ink/45">{card.tag}</p>
                    <h3 className="mt-1 font-display text-xl font-bold leading-none text-ink">{MODE_LABEL[card.mode]}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink/50">{MODE_BLURB[card.mode]}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-12 sm:px-6" id="how">
          <div className="mx-auto max-w-6xl rounded-[36px] border border-ink/10 bg-white p-5 shadow-[0_30px_90px_rgba(0,0,0,.24)] sm:p-9">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8F26B]">Not a textbook. A route.</p>
                <h2 className="h2 mt-2 text-ink">Learn the system by living it.</h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/55">
                  Every journey is scored on time, Game Naira spent, wrong turns and correct steps. Every navigation
                  guide carries a verify flag. The game rewards asking, checking and escalating — not guessing.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-[10px] font-semibold text-ink/55"><Sparkles className="h-3.5 w-3.5 text-[#B8F26B]" /> Real wayfinding logic</span>
                  <span className="flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-[10px] font-semibold text-ink/55"><Users className="h-3.5 w-3.5 text-[#D9B8FF]" /> 50 fictional lives</span>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: MapPin, title: 'Navigate, don’t guess', body: 'Walk a cutaway life-sim map, step inside the OPD, set a waypoint, read signs and confirm the right service point.', tone: 'bg-[#B8F26B] text-[#07151D]' },
                  { icon: BookOpen, title: 'Study with pressure', body: 'Timetable check-ins, lecture sprints, spaced repetition, OSCE ordering and timed mock exams.', tone: 'bg-[#FFD166] text-[#07151D]' },
                  { icon: Users, title: 'Play the crowd', body: 'Meet 50 fictional staff, patients, students and relatives, see other players, chat with a filter and join study groups.', tone: 'bg-[#FF9A78] text-[#07151D]' },
                  { icon: ShieldCheck, title: 'Safety is a mechanic', body: 'Triage priority, privacy, consent, SBAR handover and “ask staff” are rewarded, not bypassed.', tone: 'bg-[#D9B8FF] text-[#07151D]' },
                ].map((feature) => (
                  <div key={feature.title} className="rounded-[24px] border border-ink/10 bg-[#F8FBF6] p-4">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${feature.tone}`}>
                      <feature.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold text-ink">{feature.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/50">{feature.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-12 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-3 lg:grid-cols-[1.2fr_.8fr]">
            <div className="rounded-[30px] border border-ink/10 bg-white p-6 sm:p-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8F26B]">The daily loop</p>
              <h2 className="h2 mt-1 text-ink">Wake. Move. Learn. Repeat.</h2>
              <ol className="mt-6 space-y-4">
                {[
                  ['01', 'Check the clock & needs', 'Hunger, energy, hygiene, bladder, fun and social all move. Rest and food are strategy.'],
                  ['02', 'Walk the dollhouse map', 'Tap a building or use WASD/arrows. Hospital rooms open into cutaway wards, queues and waiting areas; your waypoint draws a route around walkable ground.'],
                  ['03', 'Handle the day', 'Attend class, study, hustle, complete a journey, run a shift or help a relative find a ward.'],
                  ['04', 'Bank the lesson', 'XP, mastery, streaks, badges and leaderboards reward accurate, safe decisions.'],
                ].map(([num, title, body]) => (
                  <li key={num} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B8F26B] font-mono text-[10px] font-bold text-[#07151D]">{num}</span>
                    <div>
                      <p className="text-sm font-bold text-ink">{title}</p>
                      <p className="text-xs leading-relaxed text-ink/50">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[30px] border border-ink/10 bg-white p-6 sm:p-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B8FF]">Sample access</p>
              <h2 className="h2 mt-1 text-ink">Kick the tyres.</h2>
              <p className="mt-2 text-sm text-ink/50">Seeded demo player account for local evaluation:</p>
              <div className="mt-4 space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-ink/10 bg-[#F8FBF6] px-3 py-2">
                  <span className="text-ink/40">email</span>
                  <span className="truncate font-semibold text-ink">student@cmul.life</span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-ink/10 bg-[#F8FBF6] px-3 py-2">
                  <span className="text-ink/40">password</span>
                  <span className="font-semibold text-ink">CampusLife2026!</span>
                </div>
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-ink/40">
                Demo accounts are created only when <code>SEED_DEMO_PLAYERS=true</code>. Disable them before a public
                deployment. Staff demo credentials are in the README.
              </p>
              <Button variant="lilac" className="mt-4 w-full" onClick={() => navigate('/login')} iconRight={<ArrowRight className="h-4 w-4" />}>
                Open demo login
              </Button>
            </div>
          </div>
        </section>

        <section className="px-4 pb-10 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[30px] border border-ink/10 bg-white p-5 sm:p-6">
            <DisclaimerCard />
            <div className="mt-5 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <LogoMark size={40} />
                <div>
                  <p className="font-display text-sm font-bold text-ink">An unofficial educational project</p>
                  <p className="text-[11px] text-ink/45">Built for learning, not endorsement. All content is editable sample data.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to="/medilag" className="rounded-full border border-ink/10 px-3 py-1.5 text-[10px] font-semibold text-ink/65 hover:bg-[#F3F7F2]">Medilag story</Link>
                <Link to="/privacy" className="rounded-full border border-ink/10 px-3 py-1.5 text-[10px] font-semibold text-ink/65 hover:bg-[#F3F7F2]">Privacy</Link>
                <Link to="/terms" className="rounded-full border border-ink/10 px-3 py-1.5 text-[10px] font-semibold text-ink/65 hover:bg-[#F3F7F2]">Terms</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
