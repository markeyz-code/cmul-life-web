export type PlaceId = 'gate' | 'library' | 'records' | 'opd' | 'pharmacy' | 'food';
export type CharacterId = 'student' | 'patient' | 'visitor' | 'practitioner';

export interface MapBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  label: string;
}

export interface Place {
  id: PlaceId;
  label: string;
  x: number;
  y: number;
  kind: 'gate' | 'service' | 'side';
  block?: MapBlock;
  short?: string;
}

export interface QuestStep {
  label: string;
  placeId: PlaceId;
  xp: number;
  fee?: number;
}

export const MAP = { width: 520, height: 380, roadX: 250, roadY: 190, startX: 250, startY: 350 };

export const PLACES: Place[] = [
  { id: 'gate', label: 'Gate', x: 250, y: 350, kind: 'gate', short: 'Gate' },
  {
    id: 'library',
    label: 'Library',
    short: 'Library',
    x: 60,
    y: 190,
    kind: 'service',
    block: { x: 18, y: 62, w: 84, h: 94, fill: '#C9B6FF', label: 'LIBRARY' },
  },
  {
    id: 'records',
    label: 'Records',
    short: 'Records',
    x: 320,
    y: 190,
    kind: 'service',
    block: { x: 282, y: 220, w: 78, h: 88, fill: '#F3EFE3', label: 'RECORDS' },
  },
  {
    id: 'opd',
    label: 'OPD',
    short: 'OPD',
    x: 370,
    y: 190,
    kind: 'service',
    block: { x: 288, y: 56, w: 72, h: 104, fill: '#FF6B3D', label: 'OPD' },
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    short: 'Pharmacy',
    x: 430,
    y: 190,
    kind: 'service',
    block: { x: 368, y: 56, w: 58, h: 104, fill: '#C6F24E', label: 'RX' },
  },
  {
    id: 'food',
    label: 'Food',
    short: 'Food',
    x: 475,
    y: 190,
    kind: 'side',
    block: { x: 434, y: 56, w: 68, h: 104, fill: '#FFD25A', label: 'FOOD' },
  },
];

/** Extra blocks are scenery only. They are not stops and cannot be tapped. */
export const MAP_SCENERY = [
  { x: 112, y: 62, w: 122, h: 94, fill: '#FFD25A' },
  { x: 26, y: 222, w: 86, h: 80, fill: '#FF6B3D' },
  { x: 120, y: 222, w: 86, h: 80, fill: '#C9B6FF' },
  { x: 372, y: 222, w: 63, h: 82, fill: '#C6F24E' },
];

export const PLACE_BY_ID = Object.fromEntries(PLACES.map((place) => [place.id, place])) as Record<PlaceId, Place>;

export const FEES = {
  food: 300,
  records: 500,
};

export const QUESTS: QuestStep[] = [
  { label: 'Reach the OPD', placeId: 'opd', xp: 40 },
  { label: 'Pay at records', placeId: 'records', xp: 30, fee: FEES.records },
  { label: 'Collect drugs from the pharmacy', placeId: 'pharmacy', xp: 50 },
];

export interface CharacterOption {
  id: CharacterId;
  player: string;
  tag: string;
  name: string;
  blurb: string;
  bg: string;
  stats: { label: string; value: number }[];
}

export const CHARACTERS: CharacterOption[] = [
  {
    id: 'student',
    player: 'PLAYER 1',
    tag: 'MED PATHWAY',
    name: 'Medical Student',
    blurb: 'Orientation week, lectures, dissection and finals.',
    bg: '#C6F24E',
    stats: [
      { label: 'Knowledge', value: 80 },
      { label: 'Stamina', value: 62 },
      { label: 'Hustle', value: 72 },
    ],
  },
  {
    id: 'patient',
    player: 'PLAYER 2',
    tag: 'FIND THE CLINIC',
    name: 'Hospital Patient',
    blurb: 'Entrance, records, triage, pharmacy.',
    bg: '#FF6B3D',
    stats: [
      { label: 'Patience', value: 78 },
      { label: 'Luck', value: 48 },
      { label: 'Queue skill', value: 86 },
    ],
  },
  {
    id: 'visitor',
    player: 'PLAYER 3',
    tag: 'WARDS AND VISITING',
    name: 'Visitor or Caregiver',
    blurb: 'Find the ward. Learn the visiting rules.',
    bg: '#FFD25A',
    stats: [
      { label: 'Navigation', value: 84 },
      { label: 'Kindness', value: 94 },
      { label: 'Time', value: 58 },
    ],
  },
  {
    id: 'practitioner',
    player: 'PLAYER 4',
    tag: 'SHIFTS AND HANDOVER',
    name: 'Practitioner',
    blurb: 'Triage, refer, hand over, keep the ward moving.',
    bg: '#C9B6FF',
    stats: [
      { label: 'Speed', value: 76 },
      { label: 'Calm', value: 86 },
      { label: 'Triage', value: 90 },
    ],
  },
];

export const VITALS = [
  { label: 'Sample questions', value: 100, color: '#6FE8A5' },
  { label: 'Scenarios and stations', value: 12, color: '#FFD25A' },
  { label: 'Fictional characters', value: 50, color: '#C9B6FF' },
  { label: 'Map zones', value: 39, color: '#FF6B3D' },
];

export const TICKER_ITEMS = [
  '+40 XP Reach the OPD',
  '+30 XP Pay at records',
  '+50 XP Collect your drugs',
  '+15 XP Study session',
  'Triage first',
  'Ask staff',
  'Verify the route',
];

export const STORY_ITEMS = [
  {
    title: 'Navigate, don’t guess',
    body: 'Walk a cutaway map, step inside the OPD, set a waypoint and confirm the right service point.',
  },
  {
    title: 'Study with pressure',
    body: 'Timetable check-ins, lecture sprints, spaced repetition, OSCE ordering and timed mock exams.',
  },
  {
    title: 'Play the crowd',
    body: '50 fictional staff, patients, students and relatives. See other players and join study groups.',
  },
  {
    title: 'Safety is a mechanic',
    body: 'Triage priority, privacy, consent and SBAR handover are rewarded, never bypassed.',
  },
];

export const DAILY_DOSES = [
  {
    dose: 'DOSE 01',
    title: 'Wake.',
    body: 'Check the clock and your needs. Hunger, energy, hygiene and social all move.',
  },
  {
    dose: 'DOSE 02',
    title: 'Move.',
    body: 'Walk the dollhouse map with taps or WASD. Your waypoint draws a walkable route.',
  },
  {
    dose: 'DOSE 03',
    title: 'Learn.',
    body: 'Attend class, study, hustle, finish a shift or help a relative find a ward.',
  },
  {
    dose: 'DOSE 04',
    title: 'Repeat.',
    body: 'Bank XP, streaks, badges and leaderboard spots for accurate, safe decisions.',
  },
];
