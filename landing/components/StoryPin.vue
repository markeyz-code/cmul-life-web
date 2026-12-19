<script setup lang="ts">
import { STORY_ITEMS } from '~/data/sample';

const { enabled, play } = useSound();
const sectionEl = ref<HTMLElement | null>(null);
const trackEl = ref<HTMLElement | null>(null);
const pinEnabled = ref(true);
const activeIndex = ref(0);
let previousIndex = 0;

const sceneLabels = [
  'Illustrated route from the gate to the OPD on a lime map',
  'Illustrated study desk with books, clock and a timed paper',
  'Illustrated crowd of fictional people in a study group and queue',
  'Illustrated safety shield with a cross and triage notes',
];

function updatePin() {
  pinEnabled.value = window.innerHeight < 1400;
  if (!pinEnabled.value) {
    activeIndex.value = 3;
    previousIndex = 3;
    return;
  }
  const track = trackEl.value;
  if (!track) return;
  const rect = track.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  const end = top + rect.height - window.innerHeight;
  const progress = end > top ? Math.min(1, Math.max(0, (window.scrollY - top) / (end - top))) : 1;
  const next = Math.min(3, Math.floor(progress * 4));
  activeIndex.value = next;
  if (next !== previousIndex) {
    previousIndex = next;
    if (enabled.value) play('tick');
  }
}

onMounted(() => {
  updatePin();
  window.addEventListener('scroll', updatePin, { passive: true });
  window.addEventListener('resize', updatePin);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updatePin);
  window.removeEventListener('resize', updatePin);
});
</script>

<template>
  <section id="story" ref="sectionEl" class="story-section" :class="{ 'is-pinned': pinEnabled }" aria-labelledby="story-heading">
    <div ref="trackEl" class="story-track">
      <div class="story-sticky">
        <div class="wrap story-panel">
          <div class="scene-frame" aria-live="off">
            <div
              v-for="(item, index) in STORY_ITEMS"
              :key="item.title"
              class="story-scene"
              :class="{ active: index === activeIndex }"
              :aria-hidden="index === activeIndex ? 'false' : 'true'"
            >
              <StoryScene :variant="index" :label="sceneLabels[index]" />
            </div>
          </div>

          <div class="clipboard">
            <div class="clip" aria-hidden="true"><span /></div>
            <span class="chart-label mono">Patient chart · Four ways in</span>
            <h2 id="story-heading">Learn the system by living it.</h2>

            <ul class="story-list">
              <li
                v-for="(item, index) in STORY_ITEMS"
                :key="item.title"
                :class="{ active: index === activeIndex, ticked: index <= activeIndex }"
                :aria-current="index === activeIndex ? 'step' : undefined"
              >
                <span class="check-box" aria-hidden="true">
                  <svg v-if="index <= activeIndex" viewBox="0 0 32 32"><path d="M6 17l7 7L26 8" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
                <div>
                  <strong>{{ item.title }}</strong>
                  <p>{{ item.body }}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story-section {
  position: relative;
  background-color: var(--mint);
  background-image:
    radial-gradient(circle at 10px 10px, rgba(31, 74, 59, 0.12) 2px, transparent 2px);
  background-size: 40px 40px;
  border-top: 4px solid var(--outline);
  border-bottom: 4px solid var(--outline);
  overflow: clip;
}
.story-track {
  position: relative;
}
.story-section.is-pinned .story-track {
  height: 2600px;
}
.story-sticky {
  position: static;
  padding: 56px 0;
}
.story-section.is-pinned .story-sticky {
  position: sticky;
  top: 92px;
  padding: 26px 0;
}
.story-panel {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: clamp(28px, 4vw, 54px);
  align-items: center;
}
.scene-frame {
  position: relative;
  aspect-ratio: 1 / 1;
  max-height: 560px;
  border: var(--border);
  border-radius: 22px;
  background: var(--lime);
  box-shadow: var(--shadow);
  overflow: hidden;
}
.story-scene {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.45s ease;
  pointer-events: none;
}
.story-scene.active {
  opacity: 1;
}
.clipboard {
  position: relative;
  padding: clamp(28px, 4vw, 46px) clamp(22px, 4vw, 44px) clamp(26px, 4vw, 42px);
  border: 6px solid #80532d;
  border-radius: 16px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: 8px 8px 0 rgba(10, 26, 21, 0.65);
}
.clip {
  position: absolute;
  top: -28px;
  left: 50%;
  width: 166px;
  height: 38px;
  transform: translateX(-50%);
  border: 5px solid #59615c;
  border-radius: 11px;
  background: #a8b0aa;
  box-shadow: 3px 4px 0 rgba(10, 26, 21, 0.35);
}
.clip span {
  position: absolute;
  top: 8px;
  left: 50%;
  width: 32px;
  height: 14px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: var(--paper);
  border: 3px solid var(--outline);
}
.chart-label {
  font-size: 0.59rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #746b5b;
}
.clipboard h2 {
  max-width: 520px;
  margin-top: 14px;
  font-size: clamp(2.25rem, 4.4vw, 4rem);
  line-height: 0.94;
  letter-spacing: -0.06em;
}
.story-list {
  display: flex;
  flex-direction: column;
  gap: 17px;
  margin-top: 26px;
}
.story-list li {
  display: grid;
  grid-template-columns: 34px 1fr;
  gap: 12px;
  align-items: start;
}
.check-box {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 3px solid var(--outline);
  border-radius: 4px;
  background: var(--paper);
}
.story-list li.ticked .check-box {
  background: var(--lime);
}
.check-box svg {
  width: 26px;
  height: 26px;
}
.story-list strong {
  display: block;
  font-size: 1.03rem;
  line-height: 1.2;
  letter-spacing: -0.015em;
}
.story-list p {
  margin-top: 4px;
  color: #44554c;
  font-size: 0.84rem;
  line-height: 1.38;
}

@media (max-width: 960px) {
  .story-panel {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .scene-frame {
    width: 100%;
    aspect-ratio: 16 / 10;
    max-height: 430px;
  }
}
@media (max-width: 760px) {
  .story-section.is-pinned .story-track {
    height: 2600px;
  }
  .story-section.is-pinned .story-sticky {
    top: 106px;
    padding: 10px 0;
  }
  .story-panel {
    gap: 30px;
  }
  .scene-frame {
    aspect-ratio: 16 / 8;
    border-radius: 16px;
    box-shadow: 5px 5px 0 var(--outline);
  }
  .clipboard {
    padding: 26px 17px 20px;
    border-width: 5px;
    box-shadow: 5px 5px 0 rgba(10, 26, 21, 0.65);
  }
  .clip {
    top: -24px;
    width: 126px;
    height: 32px;
  }
  .clipboard h2 {
    font-size: clamp(1.95rem, 8.7vw, 2.6rem);
    margin-top: 10px;
  }
  .story-list {
    gap: 11px;
    margin-top: 16px;
  }
  .story-list li {
    grid-template-columns: 28px 1fr;
    gap: 9px;
  }
  .check-box {
    width: 28px;
    height: 28px;
  }
  .check-box svg {
    width: 21px;
    height: 21px;
  }
  .story-list strong {
    font-size: 0.92rem;
  }
  .story-list p {
    font-size: 0.76rem;
    line-height: 1.32;
  }
}
</style>
