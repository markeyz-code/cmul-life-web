import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  HeartPulse,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  AVATAR_PALETTE,
  DEFAULT_AVATAR,
  MODE_BLURB,
  MODE_LABEL,
  type AvatarConfig,
  type PlayerMode,
  type PlayerProfile,
  type PractitionerRole,
} from '@cmul/shared';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { api, errorMessage } from '../lib/api';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { PortraitChooser } from '../components/profile/PortraitChooser';
import { readPortrait } from '../lib/portrait';
import { SafetyBar, Field } from '../components/ui';
import { Logo, LogoMark } from '../components/Logo';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';
import { SignupNeeded } from '../components/SignupNeeded';

const modes: { mode: PlayerMode; icon: typeof GraduationCap; tone: string }[] = [
  { mode: 'student', icon: GraduationCap, tone: 'bg-forest text-cream' },
  { mode: 'patient', icon: HeartPulse, tone: 'bg-orange text-ink' },
  { mode: 'visitor', icon: Users, tone: 'bg-sun text-ink' },
  { mode: 'practitioner', icon: Stethoscope, tone: 'bg-plum text-white' },
];

const LEVELS = [100, 200, 300, 400, 500, 600];
const PRACTITIONER_ROLES: { value: PractitionerRole; label: string }[] = [
  { value: 'house_officer', label: 'House officer' },
  { value: 'resident', label: 'Resident' },
  { value: 'consultant', label: 'Consultant' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'lab_scientist', label: 'Lab scientist' },
  { value: 'pharmacist', label: 'Pharmacist' },
];

export default function OnboardingPage() {
  const user = useAuthStore((state) => state.user);
  const { profile, setProfile } = useGameStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<PlayerMode>('student');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [studentLevel, setStudentLevel] = useState(400);
  const [complaint, setComplaint] = useState('Fictional: persistent fever follow-up');
  const [isEmergency, setIsEmergency] = useState(false);
  const [visitingWard, setVisitingWard] = useState('Sample Ward A');
  const [relationship, setRelationship] = useState('Sibling');
  const [practitionerRole, setPractitionerRole] = useState<PractitionerRole>('house_officer');
  const [department, setDepartment] = useState('Internal Medicine');
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [portrait, setPortrait] = useState<string | null>(() => readPortrait(user?.id));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) return <SignupNeeded />;
  if (profile) return <Navigate to="/play" replace />;

  const canContinue = () => {
    if (step === 1) {
      if (displayName.trim().length < 2) return false;
      if (mode === 'patient' && complaint.trim().length < 3) return false;
      if (mode === 'visitor' && (!visitingWard.trim() || !relationship.trim())) return false;
      if (mode === 'practitioner' && !department.trim()) return false;
    }
    return true;
  };

  const next = () => {
    if (!canContinue()) return;
    setStep((value) => Math.min(3, value + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    setError('');
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        mode,
        displayName: displayName.trim(),
        avatar,
      };
      if (mode === 'student') {
        payload.studentLevel = studentLevel;
        payload.studentProgram = 'MBBS';
      }
      if (mode === 'patient') {
        payload.complaint = complaint.trim();
        payload.isEmergency = isEmergency;
      }
      if (mode === 'visitor') {
        payload.visitingWard = visitingWard;
        payload.relationship = relationship;
      }
      if (mode === 'practitioner') {
        payload.practitionerRole = practitionerRole;
        payload.department = department;
      }
      const created = await api.post<PlayerProfile>('/game/character', payload);
      setProfile(created);
      toast('Character created', 'success', 'Your first set of daily quests is live.');
      navigate('/play', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar compact />
      <header className="border-b-2 border-ink bg-paper px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <span className="chip bg-lime">Character studio · {step + 1}/4</span>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
        <div className="mb-6 grid grid-cols-4 gap-1.5">
          {['Mode', 'Details', 'Look', 'Ready'].map((label, index) => (
            <div key={label}>
              <div className={cn('h-2 border border-ink', index <= step ? 'bg-lime' : 'bg-paper')} />
              <p className={cn('mt-1 font-mono text-[8px] uppercase tracking-wider', index <= step ? 'text-ink' : 'text-ink/35')}>{label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
          <div className="panel min-h-[480px] p-4 sm:p-6">
            {step === 0 && (
              <div>
                <p className="eyebrow">Step 1 · Pick your pressure</p>
                <h1 className="h2 mt-1">How do you enter the story?</h1>
                <p className="mt-2 max-w-xl text-sm text-ink/55">You can create another account later to try a different mode. This choice shapes your starting needs, money and routes.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {modes.map((item) => {
                    const selected = mode === item.mode;
                    return (
                      <button
                        key={item.mode}
                        onClick={() => setMode(item.mode)}
                        className={cn(
                          'relative min-h-[150px] border-2 border-ink p-4 text-left shadow-brut-sm transition-transform hover:-translate-y-0.5',
                          item.tone,
                          selected && 'shadow-brut ring-4 ring-lime/70',
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <item.icon className="h-7 w-7" />
                          {selected && <span className="border-2 border-ink bg-lime p-1 text-ink"><Check className="h-3.5 w-3.5" /></span>}
                        </div>
                        <p className="mt-5 font-display text-base uppercase">{MODE_LABEL[item.mode]}</p>
                        <p className="mt-1 text-[11px] leading-relaxed opacity-70">{MODE_BLURB[item.mode]}</p>
                      </button>
                    );
                  })}
                </div>
                <Button className="mt-6" variant="dark" onClick={next} iconRight={<ArrowRight className="h-4 w-4" />}>
                  Continue as {MODE_LABEL[mode]}
                </Button>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="eyebrow">Step 2 · Your context</p>
                <h1 className="h2 mt-1">{MODE_LABEL[mode]} setup</h1>
                <p className="mt-2 text-sm text-ink/55">All names, wards, complaints and departments below are fictional game data.</p>
                <div className="mt-5 space-y-4">
                  <Field label="Character name">
                    <input className="input" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={30} minLength={2} placeholder="e.g. Tola A." />
                  </Field>
                  {mode === 'student' && (
                    <>
                      <Field label="MBBS level" hint="Programmes are loaded from configuration; this build ships the MBBS sample pathway.">
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {LEVELS.map((level) => (
                            <button
                              key={level}
                              onClick={() => setStudentLevel(level)}
                              className={cn('border-2 border-ink py-2 font-mono text-sm font-bold', studentLevel === level ? 'bg-lime' : 'bg-paper hover:bg-cream')}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </Field>
                      <div className="border-2 border-ink bg-cream p-3 text-[11px] text-ink/60">
                        <strong className="text-ink">Sample phase:</strong>{' '}
                        {studentLevel <= 200 ? 'Preclinical' : studentLevel === 300 ? 'Paraclinical' : 'Clinical'}.
                        Timetable and posting content is illustrative; verify official CMUL calendars and venues.
                      </div>
                    </>
                  )}
                  {mode === 'patient' && (
                    <>
                      <Field label="Why are you visiting? (fictional)">
                        <input className="input" value={complaint} onChange={(event) => setComplaint(event.target.value)} maxLength={160} placeholder="A fictional reason for the journey" />
                      </Field>
                      <label className="flex items-start gap-2 border-2 border-ink bg-paper p-3 text-xs">
                        <input type="checkbox" checked={isEmergency} onChange={(event) => setIsEmergency(event.target.checked)} className="mt-0.5 h-4 w-4 accent-danger" />
                        <span>
                          This is a <strong>fictional emergency</strong> scenario.
                          <span className="mt-1 block text-[10px] text-danger">
                            In real life, do not use this game. Go to the nearest emergency unit or alert staff immediately.
                          </span>
                        </span>
                      </label>
                    </>
                  )}
                  {mode === 'visitor' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Visiting which sample ward?" hint="Fictional ward labels only.">
                        <select className="input" value={visitingWard} onChange={(event) => setVisitingWard(event.target.value)}>
                          {['Sample Ward A', 'Sample Ward B', 'Sample Ward C', 'Not sure yet'].map((ward) => <option key={ward}>{ward}</option>)}
                        </select>
                      </Field>
                      <Field label="Relationship">
                        <select className="input" value={relationship} onChange={(event) => setRelationship(event.target.value)}>
                          {['Sibling', 'Parent', 'Child', 'Spouse', 'Friend', 'Community member'].map((item) => <option key={item}>{item}</option>)}
                        </select>
                      </Field>
                    </div>
                  )}
                  {mode === 'practitioner' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Role">
                        <select className="input" value={practitionerRole} onChange={(event) => setPractitionerRole(event.target.value as PractitionerRole)}>
                          {PRACTITIONER_ROLES.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                        </select>
                      </Field>
                      <Field label="Department">
                        <select className="input" value={department} onChange={(event) => setDepartment(event.target.value)}>
                          {['Internal Medicine', 'Surgery', 'Paediatrics', 'Obstetrics & Gynaecology', 'Community Health', 'Laboratory Medicine', 'Pharmacy'].map((item) => <option key={item}>{item}</option>)}
                        </select>
                      </Field>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(0)} iconLeft={<ArrowLeft className="h-4 w-4" />}>Back</Button>
                  <Button variant="dark" onClick={next} disabled={!canContinue()} iconRight={<ArrowRight className="h-4 w-4" />}>Next: create your look</Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="eyebrow">Step 3 · Look the part</p>
                <h1 className="h2 mt-1">Build your avatar</h1>
                <p className="mt-2 text-sm text-ink/55">Cosmetics unlock as you level. Colour choices are free.</p>
                <div className="mt-5 space-y-4">
                  <div>
                    <p className="label">Skin tone</p>
                    <div className="flex flex-wrap gap-2">
                      {AVATAR_PALETTE.skin.map((color) => (
                        <button key={color} onClick={() => setAvatar({ ...avatar, skin: color })} className={cn('h-9 w-9 rounded-full border-2 border-ink', avatar.skin === color && 'ring-4 ring-lime')} style={{ background: color }} aria-label={`Skin tone ${color}`} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="label">Outfit</p>
                    <div className="flex flex-wrap gap-2">
                      {AVATAR_PALETTE.outfit.map((color) => (
                        <button key={color} onClick={() => setAvatar({ ...avatar, outfit: color })} className={cn('h-9 w-9 border-2 border-ink', avatar.outfit === color && 'ring-4 ring-lime')} style={{ background: color }} aria-label={`Outfit colour ${color}`} />
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="label">Hair</p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_PALETTE.hair.map((hair) => (
                          <button key={hair} onClick={() => setAvatar({ ...avatar, hair })} className={cn('border-2 border-ink px-2 py-1 text-[10px] font-bold uppercase', avatar.hair === hair ? 'bg-lime' : 'bg-paper')}>{hair}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="label">Accessory</p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_PALETTE.accessory.map((accessory) => (
                          <button key={accessory} onClick={() => setAvatar({ ...avatar, accessory })} className={cn('border-2 border-ink px-2 py-1 text-[10px] font-bold uppercase', avatar.accessory === accessory ? 'bg-lime' : 'bg-paper')}>{accessory}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="label">Hair colour</p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_PALETTE.hairColor.map((hairColor) => (
                          <button key={hairColor} onClick={() => setAvatar({ ...avatar, hairColor })} className={cn('h-7 w-7 rounded-full border-2 border-ink', avatar.hairColor === hairColor && 'ring-4 ring-lime')} style={{ background: hairColor }} aria-label={`Hair colour ${hairColor}`} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="label">Facial hair</p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_PALETTE.facialHair.map((facialHair) => (
                          <button key={facialHair} onClick={() => setAvatar({ ...avatar, facialHair: facialHair as AvatarConfig['facialHair'] })} className={cn('border-2 border-ink px-2 py-1 text-[10px] font-bold uppercase', avatar.facialHair === facialHair ? 'bg-lime' : 'bg-paper')}>{facialHair}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="label">Outfit pattern</p>
                    <div className="flex flex-wrap gap-1.5">
                      {AVATAR_PALETTE.pattern.map((pattern) => (
                        <button key={pattern} onClick={() => setAvatar({ ...avatar, pattern: pattern as AvatarConfig['pattern'] })} className={cn('border-2 border-ink px-2 py-1 text-[10px] font-bold uppercase', avatar.pattern === pattern ? 'bg-lime' : 'bg-paper')}>{pattern}</button>
                      ))}
                    </div>
                  </div>
                  {user && (
                    <PortraitChooser userId={user.id} avatar={avatar} portrait={portrait} onChange={setPortrait} />
                  )}
                </div>
                <div className="mt-6 flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(1)} iconLeft={<ArrowLeft className="h-4 w-4" />}>Back</Button>
                  <Button variant="dark" onClick={next} iconRight={<ArrowRight className="h-4 w-4" />}>Review character</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="eyebrow">Step 4 · Check the details</p>
                <h1 className="h2 mt-1">Ready for resumption?</h1>
                <p className="mt-2 text-sm text-ink/55">You can change your avatar and settings later. This creates a fictional character only.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Mode', MODE_LABEL[mode]],
                    ['Name', displayName],
                    ['Start money', 'Game Naira, fictional'],
                    ['Location', 'CMUL Life sample world'],
                    ...(mode === 'student' ? [['MBBS level', String(studentLevel)], ['Phase', studentLevel <= 200 ? 'Preclinical' : studentLevel === 300 ? 'Paraclinical' : 'Clinical']] : []),
                    ...(mode === 'patient' ? [['Fictional concern', complaint], ['Emergency scenario', isEmergency ? 'Yes — game only' : 'No']] : []),
                    ...(mode === 'visitor' ? [['Visiting', visitingWard], ['Relationship', relationship]] : []),
                    ...(mode === 'practitioner' ? [['Role', practitionerRole.replace('_', ' ')], ['Department', department]] : []),
                  ].map(([label, value]) => (
                    <div key={label} className="border-2 border-ink bg-cream p-3">
                      <p className="font-mono text-[8px] uppercase tracking-wider text-ink/45">{label}</p>
                      <p className="mt-1 text-sm font-bold capitalize-first">{value}</p>
                    </div>
                  ))}
                </div>
                {isEmergency && (
                  <div className="mt-3 flex gap-2 border-2 border-danger bg-danger/10 p-3 text-xs text-danger">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>This creates a fictional emergency scenario only. It is not medical advice or a real emergency service.</p>
                  </div>
                )}
                {error && <div className="mt-3 border-2 border-danger bg-danger/10 p-3 text-xs font-semibold text-danger">{error}</div>}
                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  <Button variant="ghost" onClick={() => setStep(2)} iconLeft={<ArrowLeft className="h-4 w-4" />}>Back</Button>
                  <Button variant="primary" size="lg" onClick={submit} loading={loading} iconRight={!loading ? <Sparkles className="h-4 w-4" /> : undefined}>
                    Enter CMUL Life
                  </Button>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-ink/40">
                  By entering, you confirm this is a fictional educational game. Game Naira cannot be withdrawn or
                  exchanged. No real patient data should ever be entered.
                </p>
              </div>
            )}
          </div>

          <aside className="space-y-3">
            <div className="panel overflow-hidden">
              <div className="border-b border-ink/10 bg-[#F4F9F0] px-3 py-2 text-ink">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-forest">Character preview</p>
              </div>
              <div className="flex flex-col items-center p-5">
                <div className="relative">
                  <Avatar avatar={avatar} portrait={portrait} size={116} online frame />
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-ink bg-lime px-2 py-0.5 font-mono text-[8px] font-bold uppercase">
                    Level 1
                  </span>
                </div>
                <p className="mt-5 font-display text-lg uppercase">{displayName || 'Your name'}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">{MODE_LABEL[mode]}</p>
                <div className="mt-4 w-full space-y-1.5 border-t-2 border-ink pt-3 text-[10px]">
                  <div className="flex justify-between"><span className="text-ink/45">Start money</span><span className="font-bold">₲{mode === 'practitioner' ? '10,000' : mode === 'patient' ? '8,000' : mode === 'visitor' ? '6,000' : '4,500'}</span></div>
                  <div className="flex justify-between"><span className="text-ink/45">Starting XP</span><span className="font-bold">0</span></div>
                  <div className="flex justify-between"><span className="text-ink/45">Streak</span><span className="font-bold">Day 1</span></div>
                </div>
              </div>
            </div>
            <div className="border-2 border-ink bg-sun/60 p-3">
              <div className="flex gap-2">
                <LogoMark size={28} />
                <div>
                  <p className="font-display text-[11px] uppercase">Fictional world</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-ink/60">
                    Routes, wards, timetables, scenarios and fees are sample content. Verify with official CMUL or LUTH
                    sources. The game is not endorsed by either institution.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
