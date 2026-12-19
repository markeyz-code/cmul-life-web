import { FEES, MAP, PLACE_BY_ID, QUESTS, type CharacterId, type PlaceId } from '~/data/sample';

export type GameSound = 'click' | 'step' | 'eat' | 'buzz' | 'quest';
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface GameState {
  x: number;
  y: number;
  target: PlaceId | null;
  minutes: number;
  hunger: number;
  energy: number;
  hygiene: number;
  social: number;
  xp: number;
  coins: number;
  questIndex: number;
  done: boolean;
  message: string;
  selectedCharacter: CharacterId | null;
}

const soundListeners = new Set<(event: GameSound) => void>();
let walkTimer: ReturnType<typeof setInterval> | null = null;

export function onGameSound(listener: (event: GameSound) => void): () => void {
  soundListeners.add(listener);
  return () => soundListeners.delete(listener);
}

function emitSound(event: GameSound): void {
  if (typeof window === 'undefined') return;
  soundListeners.forEach((listener) => listener(event));
}

function initialState(): GameState {
  return {
    x: MAP.startX,
    y: MAP.startY,
    target: null,
    minutes: 405,
    hunger: 62,
    energy: 80,
    hygiene: 90,
    social: 40,
    xp: 0,
    coins: 4500,
    questIndex: 0,
    done: false,
    message: 'Tap a place to walk there. Or use the arrow buttons.',
    selectedCharacter: null,
  };
}

function moved(value: number, target: number, step: number): number {
  if (Math.abs(target - value) <= step) return target;
  return value + Math.sign(target - value) * step;
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function spendStep(state: GameState): void {
  state.minutes = Number((state.minutes + 0.2).toFixed(2));
  state.hunger = Math.max(0, Number((state.hunger - 0.1).toFixed(2)));
  state.energy = Math.max(0, Number((state.energy - 0.05).toFixed(2)));
}

export function formatClock(minutes: number): string {
  const total = Math.floor(minutes);
  const hours = Math.floor(total / 60) % 24;
  const mins = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function useGame() {
  const state = useState<GameState>('cmul-life-game', initialState);

  function stopWalk(): void {
    if (walkTimer) {
      clearInterval(walkTimer);
      walkTimer = null;
    }
  }

  function arrive(placeId: PlaceId): void {
    const game = state.value;
    game.target = null;
    if (game.done) {
      game.message = 'Run complete. Tap Replay.';
      return;
    }

    const quest = QUESTS[game.questIndex];
    if (quest && quest.placeId === placeId) {
      if (quest.fee && game.coins < quest.fee) {
        game.message = `You need ₦${quest.fee} to pay at records.`;
        emitSound('buzz');
        return;
      }
      if (quest.fee) game.coins -= quest.fee;
      game.xp += quest.xp;
      game.questIndex += 1;
      if (game.questIndex >= QUESTS.length) {
        game.done = true;
        game.message = 'Run complete.';
      } else {
        game.message = `${quest.label} complete. +${quest.xp} XP. Next: ${QUESTS[game.questIndex].label}.`;
      }
      emitSound('quest');
      return;
    }

    if (placeId === 'food') {
      if (game.coins < FEES.food) {
        game.message = `Food costs ₦${FEES.food}. You do not have enough coins.`;
        emitSound('buzz');
        return;
      }
      game.coins -= FEES.food;
      game.hunger = Math.min(100, game.hunger + 30);
      game.xp += 5;
      emitSound('eat');
      emitSound('buzz');
      game.message = `Food stop. Hunger +30, ₦${FEES.food}, +5 XP. Current quest: ${QUESTS[game.questIndex].label}.`;
      return;
    }

    if (placeId === 'library') {
      game.energy = Math.max(0, game.energy - 10);
      game.xp += 15;
      emitSound('buzz');
      game.message = `Library. +15 XP, energy -10. Current quest: ${QUESTS[game.questIndex].label}.`;
      return;
    }

    game.message = `That stop is not on your route. Current quest: ${QUESTS[game.questIndex].label}.`;
    emitSound('buzz');
  }

  function autoStep(): void {
    const game = state.value;
    if (!game.target) {
      stopWalk();
      return;
    }
    const place = PLACE_BY_ID[game.target];

    if (place.id === 'gate') {
      if (Math.abs(game.x - MAP.roadX) > 0.1) game.x = moved(game.x, MAP.roadX, 6);
      else game.y = moved(game.y, place.y, 6);
    } else if (Math.abs(game.y - MAP.roadY) > 0.1) {
      game.y = moved(game.y, MAP.roadY, 6);
    } else {
      game.x = moved(game.x, place.x, 6);
    }

    spendStep(game);
    emitSound('step');

    if (Math.abs(game.x - place.x) <= 0.1 && Math.abs(game.y - place.y) <= 0.1) {
      game.x = place.x;
      game.y = place.y;
      game.target = null;
      stopWalk();
      arrive(place.id);
    }
  }

  function startWalk(): void {
    stopWalk();
    emitSound('click');
    if (reducedMotion()) {
      const game = state.value;
      if (!game.target) return;
      const place = PLACE_BY_ID[game.target];
      game.x = place.x;
      game.y = place.y;
      game.target = null;
      spendStep(game);
      emitSound('step');
      arrive(place.id);
      return;
    }
    walkTimer = setInterval(autoStep, 40);
  }

  function goTo(placeId: PlaceId): void {
    const game = state.value;
    if (game.done) {
      game.message = 'Run complete. Tap Replay.';
      emitSound('click');
      return;
    }
    const place = PLACE_BY_ID[placeId];
    if (Math.abs(game.x - place.x) <= 0.1 && Math.abs(game.y - place.y) <= 0.1) {
      game.target = null;
      stopWalk();
      emitSound('click');
      arrive(placeId);
      return;
    }
    game.target = placeId;
    game.message = `Walking to ${place.label}.`;
    startWalk();
  }

  function steer(direction: Direction): void {
    const game = state.value;
    if (game.done) {
      game.message = 'Run complete. Tap Replay.';
      return;
    }
    game.target = null;
    stopWalk();

    const onVertical = Math.abs(game.x - MAP.roadX) <= 0.1;
    const onHorizontal = Math.abs(game.y - MAP.roadY) <= 0.1;
    const dx = direction === 'left' ? -20 : direction === 'right' ? 20 : 0;
    const dy = direction === 'up' ? -20 : direction === 'down' ? 20 : 0;

    if (dx !== 0 && !onHorizontal) {
      game.message = 'Stay on the roads. Use the junction.';
      return;
    }
    if (dy !== 0 && !onVertical) {
      game.message = 'Stay on the roads. Use the junction.';
      return;
    }

    const nextX = Math.min(500, Math.max(20, game.x + dx));
    const nextY = Math.min(350, Math.max(50, game.y + dy));
    if (nextX === game.x && nextY === game.y) {
      game.message = 'Stay on the roads. Use the junction.';
      return;
    }
    game.x = nextX;
    game.y = nextY;
    spendStep(game);
    emitSound('step');

    const reached = Object.values(PLACE_BY_ID).find(
      (place) => Math.abs(place.x - game.x) <= 0.1 && Math.abs(place.y - game.y) <= 0.1,
    );
    if (reached) arrive(reached.id);
  }

  function replay(): void {
    stopWalk();
    const selected = state.value.selectedCharacter;
    state.value = { ...initialState(), selectedCharacter: selected };
  }

  function selectCharacter(id: CharacterId): void {
    state.value.selectedCharacter = id;
  }

  const activeQuest = computed(() => (state.value.done ? null : QUESTS[state.value.questIndex] ?? null));
  const activePlace = computed(() => (activeQuest.value ? PLACE_BY_ID[activeQuest.value.placeId] : null));
  const level = computed(() => Math.floor(state.value.xp / 50) + 1);

  return { state, activeQuest, activePlace, level, goTo, steer, replay, selectCharacter, stopWalk };
}
