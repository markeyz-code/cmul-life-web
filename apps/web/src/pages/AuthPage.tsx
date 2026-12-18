import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import type { AuthSession } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { Field, SafetyBar } from '../components/ui';
import { Logo, LogoMark } from '../components/Logo';
import { toast } from '../store/toast';

type Mode = 'login' | 'signup';

const demos = [
  { label: 'Student', email: 'student@cmul.life', password: 'CampusLife2026!', tone: 'bg-forest text-cream' },
  { label: 'Patient', email: 'patient@cmul.life', password: 'CampusLife2026!', tone: 'bg-orange text-ink' },
  { label: 'Visitor', email: 'visitor@cmul.life', password: 'CampusLife2026!', tone: 'bg-sun text-ink' },
  { label: 'Practitioner', email: 'doctor@cmul.life', password: 'CampusLife2026!', tone: 'bg-plum text-white' },
];

const staffDemos = [
  { label: 'Admin', email: 'admin@cmul.life', password: 'AdminLife2026!' },
  { label: 'Content editor', email: 'editor@cmul.life', password: 'CampusLife2026!' },
  { label: 'Moderator', email: 'moderator@cmul.life', password: 'CampusLife2026!' },
];

export default function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('mode') === 'signup' ? 'signup' : 'login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [ageConfirm, setAgeConfirm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const setProfile = useGameStore((state) => state.setProfile);
  const showDevDemos = useMemo(
    () => import.meta.env.DEV || ['localhost', '127.0.0.1'].includes(window.location.hostname),
    [],
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await api.post<AuthSession>(
        mode === 'login' ? '/auth/login' : '/auth/signup',
        mode === 'login'
          ? { identifier: identifier.trim(), password }
          : {
              email: email.trim() || undefined,
              phone: phone.trim() || undefined,
              displayName: displayName.trim(),
              password,
              consent,
              ageConfirm,
            },
        { auth: false },
      );
      setSession(session);
      if (session.profile) setProfile(session.profile);
      const staff = session.user.role !== 'player';
      const target = staff
        ? session.user.role === 'content_editor'
          ? '/admin/map'
          : session.user.role === 'moderator'
            ? '/admin/reports'
            : '/admin'
        : session.profile
          ? '/play'
          : '/onboarding';
      toast(mode === 'login' ? `Welcome back, ${session.user.displayName}` : 'Account created', 'success');
      navigate(target, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (entry: { email: string; password: string }) => {
    setMode('login');
    setIdentifier(entry.email);
    setPassword(entry.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-cream lg:h-screen lg:overflow-hidden">
      <SafetyBar compact />
      <div className="mx-auto grid min-h-[calc(100vh-33px)] max-w-7xl lg:h-[calc(100vh-33px)] lg:grid-cols-[.9fr_1.1fr]">
        <aside className="no-scrollbar relative hidden overflow-hidden border-r border-ink/10 bg-white p-8 text-ink lg:sticky lg:top-0 lg:flex lg:h-[calc(100vh-33px)] lg:flex-col lg:overflow-y-auto">
          <div className="absolute inset-0 bg-adire opacity-50" aria-hidden />
          <div className="absolute -right-16 top-24 h-52 w-52 rotate-12 rounded-[36px] border-2 border-ink/10" aria-hidden />
          <div className="relative">
            <Link to="/" aria-label="Back to CMUL Life home">
              <Logo />
            </Link>
          </div>
          <div className="relative my-auto max-w-md py-10">
            <span className="sticker">The hustle starts here</span>
            <h1 className="mt-6 font-display text-5xl leading-[0.9] tracking-[-0.05em] text-ink">
              Know the map.
              <br />
              <span className="text-[#0B5D43]">Know the system.</span>
              <br />
              Pass the test.
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-ink/60">
              CMUL Life is a fictional educational sandbox. You will never enter real patient data here. You will
              practise asking, checking, escalating and finding the right door.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-2">
              {[
                ['100', 'sample questions'],
                ['32', 'sample zones'],
                ['7', 'journeys & shifts'],
                ['1', 'shared campus'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-ink/10 bg-[#F4F9F0] p-3">
                  <p className="font-display text-2xl text-[#0B5D43]">{value}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/45">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative rounded-2xl border border-ink/10 bg-[#F4F9F0] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#0B5D43]">Safety first</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/60">
              This game is for orientation and education, not medical advice. In an emergency go to the nearest
              emergency unit.
            </p>
          </div>
        </aside>

        <main className="flex flex-col p-4 sm:p-8 lg:h-[calc(100vh-33px)] lg:overflow-y-auto lg:p-10 lg:[scrollbar-gutter:stable]">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink/55 hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
            <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" /> NDPA-aware build
            </div>
          </div>

          <div className="mx-auto my-auto w-full max-w-md py-6">
            <div className="lg:hidden">
              <Logo />
            </div>
            <div className="mt-6 flex border-2 border-ink bg-paper p-1">
              {(['login', 'signup'] as Mode[]).map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setMode(item);
                    setError('');
                  }}
                  className={`flex-1 rounded-[20px] px-3 py-2 text-xs font-bold ${mode === item ? 'bg-[#B8F26B] text-[#07151D]' : 'text-ink/55 hover:bg-lime/20'}`}
                >
                  {item === 'login' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            <div className="mt-5">
              <p className="eyebrow">{mode === 'login' ? 'Welcome back' : 'New player'}</p>
              <h1 className="mt-1 font-display text-3xl leading-none tracking-[-0.04em] sm:text-4xl">
                {mode === 'login' ? 'Enter the campus.' : 'Make your character.'}
              </h1>
              <p className="mt-2 text-sm text-ink/55">
                {mode === 'login'
                  ? 'Your character, progress and streaks are waiting.'
                  : 'Start with an email or phone number. You can add a school email later.'}
              </p>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              {mode === 'signup' ? (
                <>
                  <Field label="Display name">
                    <input
                      className="input"
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="e.g. Tola A."
                      minLength={2}
                      maxLength={40}
                      required
                      autoComplete="nickname"
                    />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Email (optional)">
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink/35" />
                        <input
                          className="input pl-9"
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                        />
                      </div>
                    </Field>
                    <Field label="Phone (optional)">
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink/35" />
                        <input
                          className="input pl-9"
                          type="tel"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="+234…"
                          autoComplete="tel"
                        />
                      </div>
                    </Field>
                  </div>
                  <p className="-mt-1 text-[10px] text-ink/45">Add at least one of email or phone.</p>
                </>
              ) : (
                <Field label="Email or phone">
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink/35" />
                    <input
                      className="input pl-9"
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      placeholder="you@example.com or +234…"
                      required
                      autoComplete="username"
                    />
                  </div>
                </Field>
              )}

              <Field label="Password" hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink/35" />
                  <input
                    className="input px-9"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-2 p-1 text-ink/40 hover:text-ink"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              {mode === 'signup' && (
                <div className="space-y-3 border-2 border-ink bg-paper p-3">
                  <label className="flex items-start gap-2 text-[11px] leading-relaxed text-ink/70">
                    <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 h-4 w-4 accent-forest" required />
                    <span>
                      I agree to the <Link to="/terms" className="font-bold underline">terms</Link> and{' '}
                      <Link to="/privacy" className="font-bold underline">privacy policy</Link>, including local storage of my game session.
                    </span>
                  </label>
                  <label className="flex items-start gap-2 text-[11px] leading-relaxed text-ink/70">
                    <input type="checkbox" checked={ageConfirm} onChange={(event) => setAgeConfirm(event.target.checked)} className="mt-0.5 h-4 w-4 accent-forest" required />
                    <span>I am 13 years or older and understand this is an educational game, not a medical service.</span>
                  </label>
                </div>
              )}

              {error && (
                <div className="border-2 border-danger bg-danger/10 p-3 text-xs font-semibold text-danger" role="alert">
                  {error}
                </div>
              )}

              <Button type="submit" full size="lg" loading={loading} variant="dark" iconRight={!loading ? <ArrowRight className="h-4 w-4" /> : undefined}>
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </Button>
            </form>

            {showDevDemos && (
              <div className="mt-6 border-2 border-dashed border-ink/30 bg-cream/70 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ink/50">
                    Seeded demo access · local
                  </p>
                  <Sparkles className="h-3.5 w-3.5 text-orange" />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {demos.map((demo) => (
                    <button
                      key={demo.email}
                      type="button"
                      onClick={() => fillDemo(demo)}
                      className={`border-2 border-ink px-2 py-1.5 text-[10px] font-bold uppercase transition-transform hover:-translate-y-0.5 ${demo.tone}`}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer font-mono text-[9px] uppercase tracking-wider text-ink/40 hover:text-ink">
                    Staff demo accounts
                  </summary>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {staffDemos.map((demo) => (
                      <button
                        key={demo.email}
                        type="button"
                        onClick={() => fillDemo(demo)}
                        className="border border-ink/30 px-1 py-1 text-[9px] font-bold uppercase hover:bg-sun"
                      >
                        {demo.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[9px] leading-relaxed text-ink/40">
                    Change every seeded password before any public deployment. See README.
                  </p>
                </details>
              </div>
            )}

            <p className="mt-5 text-center text-[10px] leading-relaxed text-ink/40">
              No real patient data, ever. Demo credentials exist only when seeding is enabled.{' '}
              <Link to="/privacy" className="underline">Read the privacy policy.</Link>
            </p>
          </div>
          <div className="flex items-center justify-between text-[10px] text-ink/35">
            <span className="flex items-center gap-1"><LogoMark size={18} /> CMUL Life</span>
            <span>Unofficial educational project</span>
          </div>
        </main>
      </div>
    </div>
  );
}
