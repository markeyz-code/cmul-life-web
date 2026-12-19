import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { LandingBrand } from '../components/landing/LandingBrand';
import { HeroScene } from '../components/landing/HeroScene';
import { NeedsPreview } from '../components/landing/NeedsPreview';
import { RouteIllustration } from '../components/landing/RouteIllustration';
import '../styles/landing.css';

const navLinks = [
  { href: '#modes', label: 'Play modes' },
  { href: '#how', label: 'How it works' },
  { href: '#demo', label: 'Demo' },
];

const mobileLinks = [
  { href: '#modes', label: 'Play modes', route: false },
  { href: '#how', label: 'How it works', route: false },
  { href: '#demo', label: 'Demo', route: false },
  { href: '/medilag', label: 'Medilag story', route: true },
];

const tickerItems = [
  '+40 XP reach the OPD',
  '+30 XP pay at records',
  '+50 XP collect your drugs',
  '+15 XP study session',
  'Triage first',
  'Ask staff',
  'Verify the route',
];

const runs = [
  {
    tag: '01 · Med pathway',
    title: 'Medical Student',
    body: 'Lectures, dissection, postings, quizzes and the beautiful chaos of finals.',
    tone: 'bg-[#D7FF3F]',
  },
  {
    tag: '02 · Find the right clinic',
    title: 'Hospital Patient',
    body: 'Find the entrance, queue at records, pay, get triaged, collect drugs.',
    tone: 'bg-[#FF6B4A]',
  },
  {
    tag: '03 · Wards and visiting',
    title: 'Visitor or Caregiver',
    body: 'Locate wards, learn visiting rules and find the facilities a relative needs.',
    tone: 'bg-[#FFD166]',
  },
  {
    tag: '04 · Shifts and handover',
    title: 'Practitioner',
    body: 'Run shifts, triage, refer, write handovers and keep the ward moving.',
    tone: 'bg-[#D4B8FF]',
  },
];

const learnItems = [
  {
    number: '01',
    title: 'Navigate, don’t guess',
    body: 'Walk a cutaway map, step inside the OPD, set a waypoint and confirm the right service point.',
  },
  {
    number: '02',
    title: 'Study with pressure',
    body: 'Timetable check-ins, lecture sprints, spaced repetition, OSCE ordering and timed mock exams.',
  },
  {
    number: '03',
    title: 'Play the crowd',
    body: '50 fictional staff, patients, students and relatives. See other players and join study groups.',
  },
  {
    number: '04',
    title: 'Safety is a mechanic',
    body: 'Triage priority, privacy, consent and SBAR handover are rewarded, never bypassed.',
  },
];

const dailySteps = [
  {
    number: '01',
    title: 'Wake.',
    body: 'Check the clock and your needs. Hunger, energy, hygiene and social all move.',
  },
  {
    number: '02',
    title: 'Move.',
    body: 'Walk the dollhouse map with taps or WASD. Your waypoint draws a walkable route.',
  },
  {
    number: '03',
    title: 'Learn.',
    body: 'Attend class, study, hustle, finish a shift or help a relative find a ward.',
  },
  {
    number: '04',
    title: 'Repeat.',
    body: 'Bank XP, streaks, badges and leaderboard spots for accurate, safe decisions.',
  },
];

function documentTop(element: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return top;
}

function TiltLink({
  to,
  className,
  children,
}: {
  to: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const handleMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-4px)`;
  };
  const handleLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <Link ref={ref} to={to} className={className} onPointerMove={handleMove} onPointerLeave={handleLeave}>
      {children}
    </Link>
  );
}

export default function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [paused, setPaused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState({ questions: 100, scenarios: 12, locations: 39, characters: 50 });
  const [quest, setQuest] = useState({ step: 0, label: '' });
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    api
      .get<{ questions: number; scenarios: number; locations: number; characters: number }>('/content/stats', { auth: false })
      .then(setStats)
      .catch(() => undefined);
  }, []);

  // Scroll-linked hero progress and the landing quest HUD.
  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-landing-step]'));
    const reduce = () =>
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.body.classList.contains('reduce-motion');
    let frame = 0;
    const update = () => {
      frame = 0;
      const hero = document.querySelector<HTMLElement>('.landing-hero');
      const bar = document.querySelector<HTMLElement>('.landing-scroll-progress');
      const heroProgress = hero ? Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight))) : 1;
      hero?.style.setProperty('--landing-scroll', heroProgress.toFixed(3));
      if (bar) bar.style.width = `${Math.max(6, Math.round(heroProgress * 100))}%`;
      const marker = window.scrollY + 140;
      let next = { step: 0, label: '' };
      panels.forEach((panel) => {
        const rect = panel.getBoundingClientRect();
        if (rect.top + window.scrollY <= marker) {
          next = { step: Number(panel.dataset.landingStep), label: panel.dataset.landingLabel ?? '' };
        }
      });
      setQuest((previous) => (previous.step === next.step && previous.label === next.label ? previous : next));
      // Also reveal anything the viewport skipped, e.g. after a quick anchor jump.
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((node) => {
        if (node.getBoundingClientRect().top < window.innerHeight * 0.96) node.classList.add('is-visible');
      });
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Reveal content as it enters the viewport. Reduced-motion users get everything immediately.
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.body.classList.contains('reduce-motion');
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => menuCloseRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const handleMobileAnchor = (event: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);
    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.body.classList.contains('reduce-motion');
    window.setTimeout(() => {
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      const stickyOffset = Number.parseFloat(window.getComputedStyle(target).top) || 0;
      window.scrollTo({ top: Math.max(0, documentTop(target) - stickyOffset), behavior: reduce ? 'auto' : 'smooth' });
    }, 80);
  };

  const scrollToStep = (step: number) => {
    const target = document.querySelector<HTMLElement>(`[data-landing-step="${step}"]`);
    if (!target) return;
    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.body.classList.contains('reduce-motion');
    const stickyOffset = Number.parseFloat(window.getComputedStyle(target).top) || 0;
    window.scrollTo({ top: Math.max(0, documentTop(target) - stickyOffset), behavior: reduce ? 'auto' : 'smooth' });
  };


  const playTarget = user ? '/play' : '/login?mode=signup';
  const play = () => navigate(playTarget);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-root min-h-screen overflow-x-clip">
      <div className="bg-[#F5D35C] text-[#071711]" role="note" aria-label="Safety disclaimer">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-2 px-3 py-2 text-center font-mono text-[8px] font-semibold uppercase leading-tight tracking-[0.14em] sm:text-[10px]">
          <span className="font-bold">Educational only.</span>
          <span>Not medical advice. Game Naira is fictional and cannot be withdrawn.</span>
        </div>
      </div>

      <header className="relative z-40 border-b border-[#F7F1DF]/10 bg-[#071711]">
        <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="CMUL Life home" onClick={closeMenu}>
            <LandingBrand />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F7F1DF]/75 transition-colors hover:text-[#D7FF3F]"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/medilag"
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F7F1DF]/75 transition-colors hover:text-[#D7FF3F]"
            >
              Medilag story
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                to="/play"
                className="hidden rounded-full bg-[#D7FF3F] px-5 py-2.5 text-xs font-bold text-[#071711] transition-colors hover:bg-[#F7F1DF] sm:inline-flex"
              >
                Back to campus
              </Link>
            ) : (
              <Link
                to="/login?mode=signup"
                className="hidden rounded-full bg-[#F7F1DF] px-5 py-2.5 text-xs font-bold text-[#071711] transition-colors hover:bg-[#D7FF3F] sm:inline-flex"
              >
                Sign up free
              </Link>
            )}
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F7F1DF]/20 text-[#F7F1DF] lg:hidden"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-menu"
              onClick={() => setMenuOpen((value) => !value)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

      </header>

      {menuOpen && (
        <div
          id="landing-mobile-menu"
          className="landing-mobile-menu fixed inset-0 z-[80] flex h-[100dvh] flex-col overflow-y-auto bg-[#071711] text-[#F7F1DF] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="bg-[#F5D35C] px-4 py-2 text-center font-mono text-[8px] font-semibold uppercase leading-tight tracking-[0.14em] text-[#071711]">
            <span className="font-bold">Educational only.</span> Not medical advice. Game Naira is fictional and cannot be withdrawn.
          </div>

          <div className="relative flex items-center justify-between px-5 py-4">
            <Link to="/" onClick={closeMenu} aria-label="CMUL Life home">
              <LandingBrand />
            </Link>
            <button
              ref={menuCloseRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F7F1DF]/20 bg-[#F7F1DF] text-[#071711] transition-colors hover:bg-[#D7FF3F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7FF3F]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="pointer-events-none absolute -right-24 top-56 h-64 w-64 rounded-full border-[36px] border-[#D7FF3F]/5" aria-hidden="true" />
          <div className="pointer-events-none absolute -left-24 bottom-24 h-64 w-64 rounded-full bg-[#D4B8FF]/5 blur-3xl" aria-hidden="true" />

          <div className="relative flex flex-1 flex-col px-5 pb-4 pt-2">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D7FF3F]">Choose your route</p>
            <nav className="mt-3 flex flex-col" aria-label="Mobile">
              {mobileLinks.map((link, index) =>
                link.route ? (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={closeMenu}
                    className="landing-mobile-menu-item group flex items-center gap-4 border-b border-[#F7F1DF]/10 py-4"
                    style={{ animationDelay: `${100 + index * 70}ms` }}
                  >
                    <span className="w-6 shrink-0 font-mono text-[9px] font-semibold text-[#D7FF3F]">0{index + 1}</span>
                    <span className="flex-1 font-display text-[30px] font-bold uppercase leading-[0.95] tracking-[-0.045em] text-[#F7F1DF] transition-colors group-hover:text-[#D7FF3F] sm:text-[38px]">
                      {link.label}
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F7F1DF]/20 text-[#F7F1DF] transition-colors group-hover:border-[#D7FF3F] group-hover:bg-[#D7FF3F] group-hover:text-[#071711]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(event) => handleMobileAnchor(event, link.href)}
                    className="landing-mobile-menu-item group flex items-center gap-4 border-b border-[#F7F1DF]/10 py-4"
                    style={{ animationDelay: `${100 + index * 70}ms` }}
                  >
                    <span className="w-6 shrink-0 font-mono text-[9px] font-semibold text-[#D7FF3F]">0{index + 1}</span>
                    <span className="flex-1 font-display text-[30px] font-bold uppercase leading-[0.95] tracking-[-0.045em] text-[#F7F1DF] transition-colors group-hover:text-[#D7FF3F] sm:text-[38px]">
                      {link.label}
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F7F1DF]/20 text-[#F7F1DF] transition-colors group-hover:border-[#D7FF3F] group-hover:bg-[#D7FF3F] group-hover:text-[#071711]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </a>
                ),
              )}
            </nav>

            <div className="mt-8 border-t border-[#F7F1DF]/10 pt-5">
              <p className="font-display text-2xl font-bold leading-tight tracking-[-0.035em] text-[#F7F1DF]">The campus is waiting.</p>
              <p className="mt-1 max-w-[280px] text-xs leading-relaxed text-[#F7F1DF]/50">Four ways in. One shared Idi-Araba. Pick your pressure.</p>
            </div>
          </div>

          <div className="relative border-t border-[#F7F1DF]/10 px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-4">
            <Link
              to={user ? '/play' : '/login?mode=signup'}
              onClick={closeMenu}
              className="flex w-full items-center justify-center rounded-full bg-[#D7FF3F] px-5 py-4 text-sm font-bold text-[#071711] transition-colors hover:bg-[#F7F1DF]"
            >
              {user ? 'Back to campus' : 'Sign up free'}
            </Link>
            {!user && (
              <p className="mt-3 text-center font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#F7F1DF]/45">
                Already playing?{' '}
                <Link to="/login" onClick={closeMenu} className="text-[#D7FF3F] underline underline-offset-4">
                  Log in
                </Link>
              </p>
            )}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F7F1DF]/10 pt-3 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/35">
              <span>Sample world · Idi-Araba</span>
              <span>50 characters</span>
            </div>
          </div>
        </div>
      )}

      <main>
        <section className={`landing-hero relative isolate overflow-hidden bg-[#0B1A2A] ${paused ? 'landing-paused' : ''}`}>
          <HeroScene paused={paused} />

          <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1320px] flex-col px-4 pb-28 pt-12 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-104px)] lg:pb-32 lg:pt-20">
            <div className="mx-auto w-full max-w-[1180px] text-center">
              <span className="inline-flex rounded-full bg-[#D4B8FF] px-4 py-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-[#071711] sm:text-[9px]">
                Unofficial sample world · Idi-Araba edition
              </span>
              <p className="landing-wordmark mt-7 text-center" aria-label="CMUL Life">
                <span className="text-[#F7F1DF]">CMUL</span> <span className="text-[#D7FF3F]">LIFE</span>
              </p>
              <h1 className="mx-auto mt-6 max-w-[700px] font-display text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-[#F7F1DF] sm:text-[27px] lg:text-[32px]">
                <span className="block sm:inline">Med school is hard.</span>{' '}
                <span className="block sm:inline">
                  Finding the ward <br className="hidden sm:block" />
                  shouldn&apos;t be.
                </span>
              </h1>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={play}
                  className="rounded-full bg-[#D7FF3F] px-7 py-3 text-sm font-bold text-[#071711] transition-transform hover:-translate-y-0.5 hover:bg-[#F7F1DF]"
                >
                  Play now
                </button>
                <a
                  href="#how"
                  className="rounded-full border border-[#F7F1DF]/35 px-7 py-3 text-sm font-semibold text-[#F7F1DF] transition-colors hover:border-[#D7FF3F] hover:text-[#D7FF3F]"
                >
                  How it works
                </a>
              </div>
              <p className="mt-6 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/45 sm:text-[9px]">
                Low-bandwidth PWA · No real patient data · Fictional Game Naira
              </p>
            </div>
          </div>

          <div className="landing-float absolute right-5 top-[27%] z-20 hidden items-center gap-3 rounded-[22px] border border-[#F7F1DF]/15 bg-[#0A2A22] p-3 shadow-[0_24px_60px_rgba(0,0,0,.3)] xl:flex">
            <div>
              <p className="font-display text-xs font-bold text-[#F7F1DF]">Daily run is live!</p>
              <button
                type="button"
                onClick={play}
                className="mt-2 rounded-full bg-[#F7F1DF] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wide text-[#071711]"
              >
                Play now
              </button>
            </div>
            <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#D4B8FF]" aria-hidden="true">
              <svg width="38" height="38" viewBox="0 0 38 38">
                <circle cx="14" cy="15" r="2.2" fill="#071711" />
                <circle cx="24" cy="15" r="2.2" fill="#071711" />
                <path d="M12 23c4 4 10 4 14 0" fill="none" stroke="#071711" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20">
            <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-4 pb-6 sm:px-6">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
                aria-label={paused ? 'Resume hero animation' : 'Pause hero animation'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F7F1DF] text-[8px] font-bold uppercase tracking-[0.08em] text-[#071711] transition-colors hover:bg-[#D7FF3F]"
              >
                {paused ? 'Play' : 'Pause'}
              </button>
              <a href="#stats" className="group flex min-w-0 flex-1 items-center gap-3">
                <span className="shrink-0 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/70">Scroll to explore</span>
                <span className="relative h-[3px] flex-1 overflow-hidden bg-[#F7F1DF]/20">
                  <span className="landing-scroll-progress block h-full w-[8%] bg-[#F7F1DF]" />
                </span>
              </a>
            </div>
          </div>
        </section>

        <section id="stats" className="border-y border-[#F7F1DF]/10 bg-[#061A14]">
          <div className="mx-auto grid max-w-[1320px] grid-cols-2 sm:grid-cols-4">
            {[
              { value: stats.questions, label: 'Sample questions' },
              { value: stats.scenarios, label: 'Scenarios and stations' },
              { value: stats.characters, label: 'Fictional characters' },
              { value: stats.locations, label: 'Map zones' },
            ].map((stat, index) => (
              <div
                key={stat.label}
                data-reveal
                style={{ transitionDelay: `${index * 80}ms` }}
                className={`border-[#F7F1DF]/10 px-5 py-7 sm:border-r sm:px-7 sm:py-9 ${index === 3 ? 'sm:border-r-0' : ''} ${index < 2 ? 'border-b sm:border-b-0' : ''}`}
              >
                <p className="font-display text-5xl font-bold leading-none tracking-[-0.04em] text-[#D7FF3F] sm:text-6xl">{stat.value}</p>
                <p className="mt-3 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/55 sm:text-[9px]">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="landing-ticker overflow-hidden border-t border-[#071711]/15 bg-[#D7FF3F] py-2.5">
            <div className="landing-ticker-track flex w-max">
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-7 pr-7">
                  {tickerItems.map((item) => (
                    <span key={`${copy}-${item}`} className="whitespace-nowrap font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#071711]">
                      {item} <span className="mx-1 opacity-40">·</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="landing-stack">
        <section id="how" className="landing-stack-panel bg-[#071B16] px-4 py-16 text-[#F7F1DF] sm:px-6 lg:py-24" data-landing-step="1" data-landing-label="Inside the game" style={{ '--stack-index': 0 } as CSSProperties}>
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[300px_1fr] lg:items-center lg:gap-20">
            <div className="flex justify-center lg:justify-start" data-reveal="left">
              <div className="landing-float">
                <NeedsPreview />
              </div>
            </div>
            <div data-reveal>
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D7FF3F]">Inside the game</p>
              <h2 className="mt-3 max-w-[560px] font-display text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                Every minute costs something.
              </h2>
              <p className="mt-5 max-w-[560px] text-sm leading-relaxed text-[#F7F1DF]/60 sm:text-base">
                Hunger drops while you queue. Energy drops on call. Pick what to do next and the clock keeps moving.
              </p>
              <ul className="mt-8 max-w-[640px] border-t border-[#F7F1DF]/10">
                {[
                  ['Reach the OPD', 'Active'],
                  ['Pay at records', 'Next'],
                  ['Collect drugs from the pharmacy', 'Next'],
                ].map(([label, badge], index) => (
                  <li key={label} data-reveal style={{ transitionDelay: `${index * 80}ms` }} className="flex items-center justify-between gap-4 border-b border-[#F7F1DF]/10 py-4">
                    <span className="text-sm font-semibold text-[#F7F1DF] sm:text-[15px]">{label}</span>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] ${badge === 'Active' ? 'bg-[#D7FF3F] text-[#071711]' : 'border border-[#F7F1DF]/20 text-[#F7F1DF]/55'}`}>
                      {badge}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="modes" className="landing-stack-panel bg-[#071B16] px-4 pb-16 pt-6 text-[#F7F1DF] sm:px-6 lg:pb-24" data-landing-step="2" data-landing-label="Pick your run" style={{ '--stack-index': 1 } as CSSProperties}>
          <div className="mx-auto max-w-[1200px]">
            <h2 data-reveal className="font-display text-4xl font-bold leading-none tracking-[-0.045em] sm:text-5xl">Pick your run.</h2>
            <p data-reveal className="mt-3 text-sm text-[#F7F1DF]/55 sm:text-base">One shared campus. Four ways to feel its pressure.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {runs.map((run, index) => (
                <div key={run.title} data-reveal="scale" style={{ transitionDelay: `${index * 90}ms` }} className="h-full">
                  <TiltLink
                    to={playTarget}
                    className={`group flex h-full min-h-[285px] flex-col justify-between rounded-[26px] p-6 text-[#071711] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F1DF] ${run.tone}`}
                  >
                    <span className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] opacity-65">{run.tag}</span>
                    <div>
                      <h3 className="max-w-[220px] font-display text-[30px] font-bold leading-[0.94] tracking-[-0.04em]">{run.title}</h3>
                      <p className="mt-3 text-[13px] leading-relaxed opacity-75">{run.body}</p>
                    </div>
                  </TiltLink>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="learn" className="landing-stack-panel bg-[#F7F2E4] px-4 py-16 text-[#071711] sm:px-6 lg:py-24" data-landing-step="3" data-landing-label="Learn the system" style={{ '--stack-index': 2 } as CSSProperties}>
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[.95fr_1.05fr] lg:items-center lg:gap-16">
            <div className="mx-auto w-full max-w-[500px] overflow-hidden" data-reveal="left">
              <RouteIllustration />
            </div>
            <div data-reveal>
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#071711]/55">Four ways in</p>
              <h2 className="mt-3 max-w-[560px] font-display text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                Learn the system by living it.
              </h2>
              <div className="mt-7 border-b border-[#071711]/10">
                {learnItems.map((item, index) => (
                  <div key={item.number} data-reveal style={{ transitionDelay: `${index * 70}ms` }} className="flex gap-4 border-t border-[#071711]/10 py-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C8F64A] font-mono text-[8px] font-bold text-[#071711]">{item.number}</span>
                    <div>
                      <h3 className="font-display text-base font-bold tracking-[-0.025em]">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#071711]/65 sm:text-[13px]">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="landing-stack-panel bg-[#071711] px-4 py-16 text-[#F7F1DF] sm:px-6 lg:py-24" data-landing-step="4" data-landing-label="The daily loop" style={{ '--stack-index': 3 } as CSSProperties}>
          <div className="mx-auto max-w-[1200px]">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D7FF3F]">The daily loop</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {dailySteps.map((step, index) => (
                <div key={step.number} data-reveal style={{ transitionDelay: `${index * 90}ms` }}>
                  <p className="font-display text-[64px] font-bold leading-none tracking-[-0.06em] text-[#D7FF3F] sm:text-[74px]">{step.number}</p>
                  <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.035em]">{step.title}</h3>
                  <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-[#F7F1DF]/55 sm:text-[13px]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="landing-stack-panel bg-[#071B16] px-4 pb-16 sm:px-6" data-landing-step="5" data-landing-label="Kick the tyres" style={{ '--stack-index': 4 } as CSSProperties}>
          <div data-reveal="scale" className="mx-auto grid max-w-[1200px] gap-9 rounded-[32px] bg-[#D4B8FF] p-7 text-[#071711] sm:p-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-14 lg:p-12">
            <div>
              <h2 className="font-display text-4xl font-bold leading-none tracking-[-0.05em] sm:text-5xl">Kick the tyres.</h2>
              <p className="mt-4 max-w-[390px] text-sm leading-relaxed text-[#071711]/70 sm:text-[15px]">
                Seeded demo account for local evaluation. Disable it before any public deployment.
              </p>
            </div>
            <div className="rounded-[24px] bg-[#071711] p-5 text-[#F7F1DF] sm:p-7">
              <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-[#F7F1DF]/50">Email</p>
              <p className="mt-1 font-mono text-[13px] font-medium text-[#F7F1DF] sm:text-sm">student@cmul.life</p>
              <p className="mt-4 font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-[#F7F1DF]/50">Password</p>
              <p className="mt-1 font-mono text-[13px] font-medium text-[#F7F1DF] sm:text-sm">CampusLife2026!</p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-5 rounded-full bg-[#D7FF3F] px-5 py-2.5 text-xs font-bold text-[#071711] transition-colors hover:bg-[#F7F1DF]"
              >
                Open demo login
              </button>
            </div>
          </div>
        </section>

        </div>

        <section className="bg-[#071B16] px-4 pb-10 sm:px-6">
          <div data-reveal className="mx-auto max-w-[1200px] rounded-[9px] border border-[#E5C451] p-6 text-[#F7F1DF]">
            <p className="font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-[#E5C451]">Unofficial educational project</p>
            <p className="mt-3 max-w-[880px] text-xs leading-relaxed text-[#F7F1DF]/75 sm:text-[13px]">
              CMUL Life is not endorsed by CMUL or LUTH. Map routes, fees, timetables, cases and procedures are editable sample data. Verify everything with official sources. No real patient data. In an emergency, go to the nearest emergency unit.
            </p>
          </div>
        </section>

        <footer className="bg-[#071B16] px-4 pb-12 sm:px-6">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4 border-t border-[#F7F1DF]/10 pt-6 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/45 sm:flex-row sm:items-center sm:justify-between">
            <p>An unofficial educational project. Built for learning, not endorsement.</p>
            <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
              <Link to="/medilag" className="hover:text-[#D7FF3F]">Medilag story</Link>
              <Link to="/guide" className="hover:text-[#D7FF3F]">Public guide</Link>
              <Link to="/privacy" className="hover:text-[#D7FF3F]">Privacy</Link>
              <Link to="/terms" className="hover:text-[#D7FF3F]">Terms</Link>
            </nav>
          </div>
        </footer>
      </main>
      {quest.step > 0 && (
        <div
          className="landing-quest fixed right-5 top-2 z-50 hidden w-[276px] rounded-[18px] border border-[#F7F1DF]/15 bg-[#071F19]/95 p-2.5 text-[#F7F1DF] shadow-[0_18px_45px_rgba(0,0,0,.4)] backdrop-blur-xl xl:block"
          aria-label="Landing quest progress"
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between font-mono text-[7px] font-semibold uppercase tracking-[0.16em] text-[#F7F1DF]/45">
                <span>Landing quest</span>
                <span className="text-[#D7FF3F]">{String(quest.step).padStart(2, '0')} / 05</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-semibold">{quest.label}</span>
                <span className="shrink-0 font-mono text-[7px] font-semibold uppercase tracking-[0.12em] text-[#D7FF3F]">+{quest.step * 40} XP</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#F7F1DF]/10">
                <span className="block h-full rounded-full bg-[#D7FF3F] transition-[width] duration-500" style={{ width: `${(quest.step / 5) * 100}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => scrollToStep(quest.step >= 5 ? 1 : quest.step + 1)}
              aria-label={quest.step >= 5 ? 'Replay landing route' : 'Go to next landing zone'}
              title={quest.step >= 5 ? 'Replay route' : 'Next zone'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D7FF3F] text-[#071711] transition-colors hover:bg-[#F7F1DF]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
