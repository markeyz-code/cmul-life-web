<script setup lang="ts">
import { formatClock } from '~/composables/useGame';
import { QUESTS } from '~/data/sample';

const { state, activeQuest } = useGame();
const needs = computed(() => [
  { label: 'Hunger', value: state.value.hunger, color: 'var(--lime)' },
  { label: 'Energy', value: state.value.energy, color: 'var(--lilac)' },
  { label: 'Hygiene', value: state.value.hygiene, color: 'var(--yellow)' },
  { label: 'Social', value: state.value.social, color: 'var(--orange)' },
]);
const clock = computed(() => {
  const time = formatClock(state.value.minutes);
  return `${time} ${Number(time.slice(0, 2)) >= 12 ? 'PM' : 'AM'}`;
});
</script>

<template>
  <section id="how" class="inside-section" aria-labelledby="inside-heading">
    <div class="wrap inside-layout">
      <div class="phone-wrap reveal">
        <div class="phone" aria-label="Live game HUD preview">
          <div class="phone-notch" aria-hidden="true" />
          <div class="phone-top">
            <span class="mono">{{ clock }}</span>
            <span class="xp-chip mono">XP {{ state.xp }}</span>
          </div>
          <h3 class="phone-title">Your needs</h3>
          <div class="phone-needs">
            <div v-for="need in needs" :key="need.label" class="phone-need">
              <span class="mono">{{ need.label }}</span>
              <div
                class="phone-bar"
                role="progressbar"
                :aria-label="need.label"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="Math.round(need.value)"
              >
                <span :style="{ width: `${need.value}%`, background: need.value < 25 ? 'var(--orange)' : need.color }" />
              </div>
            </div>
          </div>
          <div class="next-up" :class="{ done: state.done }">
            <span class="mono">Next up</span>
            <strong>{{ state.done ? 'Run complete' : activeQuest?.label }}</strong>
          </div>
        </div>
      </div>

      <div class="inside-copy reveal">
        <span class="section-label">Inside the game</span>
        <h2 id="inside-heading">Every minute costs something.</h2>
        <p class="inside-intro">
          Hunger drops while you queue. Energy drops on call. Pick what to do next and the clock keeps moving.
        </p>

        <ol class="quest-log" aria-label="Quest chain">
          <li
            v-for="(quest, index) in QUESTS"
            :key="quest.label"
            :class="{
              active: index === state.questIndex && !state.done,
              done: index < state.questIndex || state.done,
            }"
          >
            <span class="quest-index mono">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="quest-name">{{ quest.label }}</span>
            <span class="quest-status mono">
              {{ index < state.questIndex || state.done ? 'DONE' : index === state.questIndex ? 'ACTIVE' : 'NEXT' }}
            </span>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.inside-section {
  position: relative;
  padding: 100px 0 110px;
  background:
    radial-gradient(circle at 82% 16%, rgba(201, 182, 255, 0.12), transparent 25%),
    #0d211c;
  color: var(--paper);
}
.inside-layout {
  display: grid;
  grid-template-columns: minmax(270px, 0.75fr) minmax(0, 1.25fr);
  gap: clamp(40px, 8vw, 120px);
  align-items: center;
}
.phone-wrap {
  display: flex;
  justify-content: center;
}
.phone {
  width: min(100%, 310px);
  padding: 22px 20px 20px;
  border: var(--border);
  border-radius: 32px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: 8px 8px 0 rgba(10, 26, 21, 0.65);
}
.phone-notch {
  width: 74px;
  height: 8px;
  margin: 0 auto 20px;
  border-radius: 999px;
  background: var(--ink);
}
.phone-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.67rem;
  font-weight: 700;
}
.xp-chip {
  padding: 5px 11px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: var(--lime);
  font-size: 0.57rem;
}
.phone-title {
  margin-top: 22px;
  font-size: 1.34rem;
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.phone-needs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
}
.phone-need {
  display: grid;
  grid-template-columns: 62px 1fr;
  align-items: center;
  gap: 8px;
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.phone-bar {
  height: 11px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: #d8cfbb;
  overflow: hidden;
}
.phone-bar span {
  display: block;
  height: 100%;
  border-right: 2px solid var(--outline);
  transition: width 0.2s linear;
}
.next-up {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 20px;
  padding: 15px 16px;
  border: 3px solid var(--outline);
  border-radius: 15px;
  background: var(--orange);
}
.next-up span {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.next-up strong {
  font-size: 1.05rem;
  line-height: 1.15;
}
.next-up.done {
  background: var(--lime);
}
.inside-copy {
  max-width: 640px;
}
.section-label {
  display: inline-block;
  margin-bottom: 18px;
  font-family: 'Space Mono', monospace;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lime);
}
.inside-copy h2 {
  font-size: clamp(2.8rem, 5.4vw, 5rem);
  line-height: 0.95;
  letter-spacing: -0.065em;
  color: var(--paper);
}
.inside-intro {
  max-width: 500px;
  margin-top: 22px;
  color: #c7d6c9;
  font-size: clamp(1rem, 1.4vw, 1.16rem);
  line-height: 1.55;
}
.quest-log {
  margin-top: 34px;
  border-top: 2px solid #355447;
}
.quest-log li {
  display: grid;
  grid-template-columns: 34px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 17px 2px;
  border-bottom: 2px solid #355447;
  color: #cbd8cc;
}
.quest-index {
  font-size: 0.62rem;
  color: #7d998a;
}
.quest-name {
  font-size: 1rem;
  font-weight: 500;
}
.quest-status {
  padding: 5px 10px;
  border: 2px solid #476656;
  border-radius: 999px;
  font-size: 0.53rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.quest-log li.active {
  color: var(--paper);
}
.quest-log li.active .quest-name {
  font-weight: 700;
}
.quest-log li.active .quest-status {
  border-color: var(--outline);
  background: var(--lime);
  color: var(--ink);
}
.quest-log li.done {
  color: #8ea294;
}
.quest-log li.done .quest-name {
  text-decoration: line-through;
  text-decoration-thickness: 1px;
}
.quest-log li.done .quest-status {
  border-color: #476656;
  color: var(--lime);
}

@media (max-width: 900px) {
  .inside-layout {
    grid-template-columns: 1fr;
  }
  .inside-copy {
    max-width: none;
  }
  .phone-wrap {
    order: 2;
  }
  .inside-copy {
    order: 1;
  }
}
@media (max-width: 560px) {
  .inside-section {
    padding: 76px 0 84px;
  }
  .phone {
    width: min(100%, 290px);
    padding: 18px 16px 16px;
    box-shadow: 5px 5px 0 rgba(10, 26, 21, 0.65);
  }
  .quest-log li {
    grid-template-columns: 26px 1fr auto;
    gap: 8px;
    padding: 14px 0;
  }
  .quest-name {
    font-size: 0.9rem;
  }
}
</style>
