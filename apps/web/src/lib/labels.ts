import type { PlayerMode, StudentPhase } from '@cmul/shared';

export const MODE_LABEL: Record<PlayerMode, string> = {
  student: 'Medical Student',
  patient: 'Hospital Patient',
  visitor: 'Visitor / Caregiver',
  practitioner: 'Practitioner',
};

export const MODE_SHORT: Record<PlayerMode, string> = {
  student: 'Student',
  patient: 'Patient',
  visitor: 'Visitor',
  practitioner: 'Practitioner',
};

export const MODE_EMOJI: Record<PlayerMode, string> = {
  student: '📚',
  patient: '🩺',
  visitor: '🧡',
  practitioner: '🥼',
};

export const PHASE_LABEL: Record<StudentPhase, string> = {
  preclinical: 'Preclinical',
  paraclinical: 'Paraclinical',
  clinical: 'Clinical',
};

export const DIFFICULTY_LABEL: Record<string, string> = {
  starter: 'Starter',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const ROLE_LABEL: Record<string, string> = {
  player: 'Player',
  admin: 'Administrator',
  content_editor: 'Content editor',
  moderator: 'Moderator',
};

export const CATEGORY_TONE: Record<string, string> = {
  'Gate & transport': 'bg-sun',
  Lecture: 'bg-forest text-cream',
  Laboratory: 'bg-plum text-white',
  Learning: 'bg-sky text-white',
  Residence: 'bg-sand',
  Food: 'bg-orange',
  Emergency: 'bg-danger text-white',
  Outpatient: 'bg-sky text-white',
  Records: 'bg-sun',
  Payments: 'bg-sun',
  Diagnostics: 'bg-mint',
  Pharmacy: 'bg-lime',
  Wards: 'bg-sky text-white',
  Theatre: 'bg-plum text-white',
  Quarters: 'bg-sand',
  Worship: 'bg-cream',
  Security: 'bg-cream',
  Amenity: 'bg-cream',
  Support: 'bg-cream',
  Social: 'bg-orange',
};

export const ACTION_LABEL: Record<string, string> = {
  eat: 'Buy a meal',
  rest: 'Rest',
  shower: 'Shower',
  toilet: 'Use restroom',
  fun: 'Unwind',
  study: 'Study session',
  work: 'Side hustle',
  transport: 'Buy transport fare',
};

export const ACTION_ICON: Record<string, string> = {
  eat: '🍲',
  rest: '😴',
  shower: '🚿',
  toilet: '🚻',
  fun: '🎶',
  study: '📖',
  work: '💼',
  transport: '🚌',
};

export function needsTone(value: number): string {
  if (value <= 20) return 'text-danger';
  if (value <= 45) return 'text-orange';
  return 'text-forest';
}

export function pct(value: number): string {
  return `${Math.round(value)}%`;
}

export function relativeTime(iso?: string | null): string {
  if (!iso) return 'just now';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

export function gameTimeLabel(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export const WEEKDAY_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export const WEEKDAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
