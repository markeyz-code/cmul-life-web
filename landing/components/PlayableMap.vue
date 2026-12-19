<script setup lang="ts">
import { formatClock } from '~/composables/useGame';
import { MAP, MAP_SCENERY, PLACES } from '~/data/sample';

const { state, activeQuest, activePlace, level, goTo, steer, replay, stopWalk } = useGame();

const blockPlaces = PLACES.filter((place) => place.block);
const placeButtons = PLACES;
const clock = computed(() => {
  const time = formatClock(state.value.minutes);
  const hour = Number(time.slice(0, 2));
  return `${time} ${hour >= 12 ? 'PM' : 'AM'}`;
});
const activeStop = computed(() => activePlace.value ?? null);
const questNumber = computed(() => Math.min(state.value.questIndex + 1, 3));
const needs = computed(() => [
  { label: 'Hunger', value: state.value.hunger, color: 'var(--lime)' },
  { label: 'Energy', value: state.value.energy, color: 'var(--lilac)' },
  { label: 'Hygiene', value: state.value.hygiene, color: 'var(--yellow)' },
  { label: 'Social', value: state.value.social, color: 'var(--orange)' },
]);

onBeforeUnmount(stopWalk);
</script>

<template>
  <section id="play" class="play-section" aria-labelledby="play-heading">
    <div class="wrap play-layout">
      <div class="play-copy reveal">
        <span class="section-label">The sample map</span>
        <h2 id="play-heading" class="play-heading">
          <span>Med school is hard.</span>
          <span class="lime">Find the ward.</span>
          <span>Win the day.</span>
        </h2>
        <p class="play-intro">
          A multiplayer life-sim set in a sample CMUL and LUTH world. Get through freshers orientation, show up for
          lectures, and learn where everything is. Patients, caregivers and doctors find their way here too. Learn the
          route, not the cheat code.
        </p>
      </div>

      <div class="game-card reveal" aria-label="Playable campus demo">
        <div class="game-status">
          <span class="mono">{{ clock }} · Idi-Araba</span>
          <span class="level-chip">LV {{ level }}</span>
          <span class="coin-chip">GAME ₦{{ state.coins.toLocaleString('en-NG') }}</span>
        </div>

        <div class="map-shell">
          <svg
            class="game-map"
            viewBox="0 0 520 380"
            role="img"
            aria-label="Simplified playable map with a horizontal road, a vertical road and six stops: gate, library, records, OPD, pharmacy and food."
          >
            <rect width="520" height="380" fill="#173b30" />

            <g v-for="block in MAP_SCENERY" :key="`scenery-${block.x}-${block.y}`">
              <rect :x="block.x" :y="block.y" :width="block.w" :height="block.h" :fill="block.fill" stroke="var(--outline)" stroke-width="4" />
            </g>

            <g v-for="place in blockPlaces" :key="`block-${place.id}`">
              <rect
                :x="place.block!.x"
                :y="place.block!.y"
                :width="place.block!.w"
                :height="place.block!.h"
                :fill="place.block!.fill"
                stroke="var(--outline)"
                stroke-width="4"
              />
              <text
                :x="place.block!.x + place.block!.w / 2"
                :y="place.block!.y + place.block!.h / 2 + 4"
                text-anchor="middle"
                font-family="Space Mono, monospace"
                font-size="9"
                font-weight="700"
                fill="var(--ink)"
              >
                {{ place.block!.label }}
              </text>
            </g>

            <rect x="0" y="171" width="520" height="38" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
            <rect x="231" y="40" width="38" height="324" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
            <path d="M12 190h496" stroke="var(--paper)" stroke-width="2" stroke-dasharray="14 12" opacity="0.55" />
            <path d="M250 54v292" stroke="var(--paper)" stroke-width="2" stroke-dasharray="14 12" opacity="0.55" />

            <g v-for="place in PLACES" :key="`marker-${place.id}`">
              <circle
                :cx="place.x"
                :cy="place.y"
                :r="place.id === activePlace?.id ? 8 : 5"
                :fill="place.id === activePlace?.id ? 'var(--orange)' : place.id === state.target ? 'var(--lime)' : 'var(--paper)'"
                stroke="var(--outline)"
                stroke-width="3"
              />
            </g>

            <g v-if="activeStop" :transform="`translate(${activeStop.x} ${Math.min(activeStop.y, 190) - 40})`" class="stop-pin">
              <path d="M0 28V0" stroke="var(--orange)" stroke-width="4" />
              <path d="M0 0h32l-8 9 8 9H0z" fill="var(--orange)" stroke="var(--outline)" stroke-width="3" />
              <circle cx="0" cy="31" r="5" fill="var(--orange)" stroke="var(--outline)" stroke-width="2.5" />
            </g>

            <g transform="translate(250 352)">
              <rect x="-25" y="-13" width="11" height="24" fill="#D5C9AF" stroke="var(--outline)" stroke-width="3" />
              <rect x="14" y="-13" width="11" height="24" fill="#D5C9AF" stroke="var(--outline)" stroke-width="3" />
              <text x="0" y="-19" text-anchor="middle" font-family="Space Mono, monospace" font-size="8" font-weight="700" fill="var(--paper)">GATE</text>
            </g>

            <g :transform="`translate(${state.x} ${state.y})`" class="player-token">
              <circle r="12" fill="var(--lime)" stroke="var(--outline)" stroke-width="4" />
              <circle cy="-2" r="4" fill="var(--paper)" />
              <path d="M-4 5c2-3 6-3 8 0" fill="none" stroke="var(--outline)" stroke-width="2" />
            </g>
          </svg>
        </div>

        <div class="game-quest">
          <div>
            <span class="mono quest-kicker">
              {{ state.done ? 'RUN COMPLETE' : `QUEST ${questNumber} OF 3` }}
            </span>
            <strong v-if="state.done">Run complete</strong>
            <strong v-else-if="activeQuest">{{ activeQuest.label }}</strong>
            <strong v-else>Ready</strong>
          </div>
          <span v-if="!state.done" class="active-pill mono">ACTIVE</span>
          <button v-else type="button" class="replay-button" @click="replay">Replay</button>
        </div>

        <div class="needs-grid">
          <div v-for="need in needs" :key="need.label" class="need-row" :class="{ low: need.value < 25 }">
            <span class="mono">{{ need.label }}</span>
            <span class="need-track" aria-hidden="true">
              <span :style="{ width: `${need.value}%`, background: need.value < 25 ? 'var(--orange)' : need.color }" />
            </span>
          </div>
        </div>

        <div class="place-buttons" aria-label="Choose a place">
          <button
            v-for="place in placeButtons"
            :key="place.id"
            type="button"
            class="place-button"
            :class="{
              'is-active': activePlace?.id === place.id,
              'is-target': state.target === place.id,
            }"
            :aria-pressed="activePlace?.id === place.id"
            @click="goTo(place.id)"
          >
            {{ place.short }}
          </button>
        </div>

        <div class="steer-row">
          <span class="mono steer-label">Or steer on the roads</span>
          <div class="steer-arrows" role="group" aria-label="Steer on the roads">
            <button type="button" aria-label="Move up" @click="steer('up')">Up</button>
            <button type="button" aria-label="Move down" @click="steer('down')">Down</button>
            <button type="button" aria-label="Move left" @click="steer('left')">Left</button>
            <button type="button" aria-label="Move right" @click="steer('right')">Right</button>
          </div>
        </div>

        <p class="game-message" role="status" aria-live="polite">{{ state.message }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.play-section {
  position: relative;
  padding: 100px 0 110px;
  background:
    radial-gradient(circle at 10% 10%, rgba(198, 242, 78, 0.1), transparent 30%),
    linear-gradient(180deg, var(--ink) 0%, #10261f 100%);
  color: var(--paper);
}
.play-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: clamp(36px, 6vw, 84px);
  align-items: start;
}
.section-label {
  display: inline-block;
  margin-bottom: 20px;
  font-family: 'Space Mono', monospace;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--lime);
}
.play-heading {
  font-size: clamp(2.5rem, 4.6vw, 4.8rem);
  line-height: 0.95;
  letter-spacing: -0.065em;
  color: var(--paper);
}
.play-heading span {
  display: block;
}
.play-heading .lime {
  color: var(--lime);
}
.play-intro {
  max-width: 500px;
  margin-top: 28px;
  color: #cbd8cc;
  font-size: clamp(1rem, 1.5vw, 1.22rem);
  line-height: 1.55;
}
.game-card {
  padding: 18px;
  border: var(--border);
  border-radius: 22px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: var(--shadow);
}
.game-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 4px 2px 14px;
  font-size: 0.72rem;
  font-weight: 700;
}
.game-status > :first-child {
  margin-right: auto;
}
.level-chip,
.coin-chip {
  padding: 6px 12px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  font-family: 'Space Mono', monospace;
  font-size: 0.6rem;
  font-weight: 700;
}
.level-chip {
  color: var(--deep-green);
}
.coin-chip {
  background: var(--orange);
  color: var(--ink);
}
.map-shell {
  overflow: hidden;
  border: var(--border);
  border-radius: 14px;
  background: #173b30;
}
.game-map {
  width: 100%;
  height: auto;
}
.stop-pin {
  filter: drop-shadow(2px 3px 0 rgba(10, 26, 21, 0.25));
}
.player-token {
  filter: drop-shadow(2px 3px 0 rgba(10, 26, 21, 0.3));
}
.game-quest {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding: 12px 16px;
  border: 3px solid var(--outline);
  border-radius: 12px;
  background: var(--ink);
  color: var(--paper);
}
.game-quest > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.quest-kicker {
  font-size: 0.57rem;
  letter-spacing: 0.12em;
  color: var(--lime);
}
.game-quest strong {
  font-size: 0.94rem;
  line-height: 1.25;
}
.active-pill {
  flex: 0 0 auto;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--lime);
  color: var(--ink);
  font-size: 0.58rem;
  font-weight: 700;
}
.replay-button {
  flex: 0 0 auto;
  padding: 8px 18px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: var(--yellow);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.needs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 18px;
  padding: 14px 2px 12px;
}
.need-row {
  display: grid;
  grid-template-columns: 56px 1fr;
  align-items: center;
  gap: 8px;
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.need-track {
  height: 9px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: #dcd4c1;
  overflow: hidden;
}
.need-track > span {
  display: block;
  height: 100%;
  border-right: 2px solid var(--outline);
  transition: width 0.2s linear;
}
.place-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding-top: 4px;
}
.place-button {
  min-height: 36px;
  padding: 6px 13px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  transition: background 0.2s ease, transform 0.2s ease;
}
.place-button:hover {
  transform: translateY(-1px);
  background: var(--yellow);
}
.place-button.is-active {
  background: var(--lime);
}
.place-button.is-target {
  background: var(--orange);
}
.steer-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding-top: 13px;
  border-top: 2px dashed #b9af98;
}
.steer-label {
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.steer-arrows {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.steer-arrows button {
  min-height: 34px;
  padding: 5px 11px;
  border: 2px solid var(--outline);
  border-radius: 9px;
  background: var(--ink);
  color: var(--paper);
  font-family: 'Space Mono', monospace;
  font-size: 0.56rem;
  font-weight: 700;
}
.game-message {
  min-height: 2.9em;
  margin-top: 12px;
  padding: 10px 12px;
  border: 2px solid #c8bfaa;
  border-radius: 10px;
  background: #e8e1d0;
  font-size: 0.78rem;
  line-height: 1.4;
}
.game-message:empty {
  display: none;
}

@media (max-width: 980px) {
  .play-layout {
    grid-template-columns: 1fr;
  }
  .play-intro {
    max-width: 640px;
  }
  .game-card {
    max-width: 660px;
    width: 100%;
    margin-inline: auto;
  }
}
@media (max-width: 560px) {
  .play-section {
    padding: 72px 0 82px;
  }
  .game-card {
    padding: 10px;
    border-radius: 16px;
    box-shadow: 5px 5px 0 var(--outline);
  }
  .game-status {
    gap: 6px;
    font-size: 0.64rem;
  }
  .game-status > :first-child {
    flex-basis: 100%;
  }
  .needs-grid {
    grid-template-columns: 1fr;
  }
  .place-buttons {
    gap: 6px;
  }
  .place-button {
    min-height: 40px;
    padding: 6px 10px;
    font-size: 0.55rem;
  }
  .steer-arrows {
    width: 100%;
  }
  .steer-arrows button {
    flex: 1;
    min-height: 42px;
  }
}
</style>
