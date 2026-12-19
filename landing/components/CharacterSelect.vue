<script setup lang="ts">
import { CHARACTERS } from '~/data/sample';

const { state, selectCharacter } = useGame();
</script>

<template>
  <section id="characters" class="character-section" aria-labelledby="character-heading">
    <div class="wrap">
      <div class="stage-heading reveal">
        <span class="section-label">Character select</span>
        <h2 id="character-heading">Choose your character.</h2>
        <p>One shared campus. Four ways to feel its pressure.</p>
      </div>

      <div class="character-grid">
        <div
          v-for="(character, index) in CHARACTERS"
          :key="character.id"
          class="character-card-wrap reveal"
        >
          <article
            class="character-card ambient"
            :class="{ selected: state.selectedCharacter === character.id }"
            :style="{ animationDelay: `${index * -0.7}s` }"
          >
          <div class="card-top" :style="{ background: character.bg }">
            <div class="card-labels mono">
              <span>{{ character.player }}</span>
              <span>{{ character.tag }}</span>
            </div>
            <div class="sprite">
              <CharacterArt :id="character.id" :label="`Illustrated ${character.name} character`" />
            </div>
          </div>
          <div class="card-bottom">
            <h3>{{ character.name }}</h3>
            <p class="character-blurb">{{ character.blurb }}</p>
            <div class="stats" aria-label="Character stats">
              <div v-for="stat in character.stats" :key="stat.label" class="stat-row">
                <span class="mono">{{ stat.label }}</span>
                <span class="stat-track" aria-hidden="true">
                  <span :style="{ width: `${stat.value}%` }" />
                </span>
              </div>
            </div>
            <button
              type="button"
              class="select-button"
              :aria-pressed="state.selectedCharacter === character.id"
              @click="selectCharacter(character.id)"
            >
              {{ state.selectedCharacter === character.id ? 'Selected' : 'Select' }}
            </button>
          </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.character-section {
  position: relative;
  padding: 100px 0 108px;
  background:
    radial-gradient(ellipse at 18% 0%, rgba(198, 242, 78, 0.2), transparent 35%),
    radial-gradient(ellipse at 82% 0%, rgba(201, 182, 255, 0.2), transparent 35%),
    linear-gradient(180deg, #0e2922 0%, #1f4a3b 100%);
  color: var(--paper);
}
.stage-heading {
  max-width: 760px;
  margin-bottom: 42px;
}
.section-label {
  display: inline-block;
  margin-bottom: 16px;
  font-family: 'Space Mono', monospace;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lime);
}
.stage-heading h2 {
  font-size: clamp(2.8rem, 5.6vw, 5rem);
  line-height: 0.92;
  letter-spacing: -0.065em;
}
.stage-heading p {
  margin-top: 16px;
  color: #c8d8cb;
  font-size: 1.05rem;
}
.character-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}
.character-card-wrap {
  display: flex;
  min-width: 0;
}
.character-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: var(--border);
  border-radius: 20px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: 8px 8px 0 rgba(6, 17, 14, 0.75);
  overflow: hidden;
}
.character-card.selected {
  outline: 5px solid var(--lime);
  outline-offset: 3px;
}
.card-top {
  position: relative;
  min-height: 204px;
  border-bottom: var(--border);
  overflow: hidden;
  animation: card-bounce 5.6s ease-in-out infinite;
}
.card-labels {
  position: absolute;
  z-index: 2;
  top: 12px;
  left: 13px;
  right: 13px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.5rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink);
}
.sprite {
  position: absolute;
  left: 11%;
  right: 11%;
  bottom: -2px;
  top: 22px;
}
.card-bottom {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 18px 16px 16px;
}
.card-bottom h3 {
  font-size: 1.38rem;
  line-height: 1.05;
  letter-spacing: -0.045em;
}
.character-blurb {
  min-height: 2.7em;
  margin-top: 8px;
  color: #405248;
  font-size: 0.79rem;
  line-height: 1.35;
}
.stats {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 17px;
}
.stat-row {
  display: grid;
  grid-template-columns: 66px 1fr;
  align-items: center;
  gap: 7px;
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.stat-track {
  height: 9px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: #d8cfba;
  overflow: hidden;
}
.stat-track > span {
  display: block;
  height: 100%;
  border-right: 2px solid var(--outline);
  background: var(--ink);
}
.select-button {
  width: 100%;
  min-height: 42px;
  margin-top: auto;
  padding: 8px 18px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  box-shadow: 4px 4px 0 rgba(10, 26, 21, 0.35);
  transition: background 0.2s ease, transform 0.2s ease;
}
.select-button:hover {
  transform: translateY(-2px);
}
.character-card.selected .select-button {
  background: var(--lime);
  color: var(--ink);
}
.select-button:focus-visible {
  outline-color: var(--lime);
}
@keyframes card-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

@media (max-width: 1080px) {
  .character-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px;
  }
}
@media (max-width: 600px) {
  .character-section {
    padding: 76px 0 84px;
  }
  .character-grid {
    grid-template-columns: 1fr;
  }
  .character-card {
    box-shadow: 5px 5px 0 rgba(6, 17, 14, 0.75);
  }
  .card-top {
    min-height: 218px;
  }
  .character-grid {
    gap: 24px;
  }
}
</style>
