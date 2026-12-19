<script setup lang="ts">
import { VITALS } from '~/data/sample';
</script>

<template>
  <section class="vitals-section" aria-labelledby="vitals-heading">
    <h2 id="vitals-heading" class="sr-only">Campus vitals</h2>
    <div class="wrap">
      <div class="monitor reveal">
        <div class="monitor-top mono">
          <span>Campus vitals</span>
          <span class="live"><i class="ambient" aria-hidden="true" /> Sample data, live</span>
        </div>

        <svg class="ecg" viewBox="0 0 1200 150" preserveAspectRatio="none" role="img" aria-label="Animated heart monitor line sweeping across a campus vitals panel">
          <defs>
            <pattern id="ecg-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="#6FE8A5" stroke-width="0.7" opacity="0.17" />
            </pattern>
          </defs>
          <rect width="1200" height="150" fill="url(#ecg-grid)" />
          <path
            d="M0 82h80l12-7 10-31 14 65 13-48 12 21h80l10-8 10-25 13 54 12-37 12 16h90l10-8 12-25 14 55 12-38 13 16h90l11-7 12-31 14 65 13-48 12 20h90l10-8 10-25 13 54 12-37 12 16h90l10-8 12-25 14 55 12-38 13 16h90l11-7 12-31 14 65 13-48 12 20h90l10-8 12-25 14 55 12-38 13 16h95"
            fill="none"
            stroke="#6FE8A5"
            stroke-width="2.4"
            stroke-linejoin="round"
            stroke-linecap="round"
            opacity="0.22"
          />
          <path
            class="ecg-line ambient"
            d="M0 82h80l12-7 10-31 14 65 13-48 12 21h80l10-8 10-25 13 54 12-37 12 16h90l10-8 12-25 14 55 12-38 13 16h90l11-7 12-31 14 65 13-48 12 20h90l10-8 10-25 13 54 12-37 12 16h90l10-8 12-25 14 55 12-38 13 16h90l11-7 12-31 14 65 13-48 12 20h90l10-8 12-25 14 55 12-38 13 16h95"
            fill="none"
            stroke="#6FE8A5"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            pathLength="1200"
          />
        </svg>

        <div class="vital-grid">
          <div v-for="vital in VITALS" :key="vital.label" class="vital">
            <span class="vital-label mono">{{ vital.label }}</span>
            <strong :style="{ color: vital.color }">{{ vital.value }}</strong>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.vitals-section {
  padding: 0 0 96px;
  background: var(--ink);
}
.monitor {
  position: relative;
  overflow: hidden;
  padding: 22px 26px 28px;
  border: 4px solid #06110e;
  border-radius: 24px;
  background: #071a14;
  color: var(--paper);
  box-shadow: 0 0 0 1px rgba(111, 232, 165, 0.15), 0 0 34px rgba(111, 232, 165, 0.08);
}
.monitor-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #8fb6a4;
}
.live {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #ff8d78;
}
.live i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff6b3d;
  box-shadow: 0 0 10px #ff6b3d;
  animation: live-blink 1.8s steps(2, end) infinite;
}
.ecg {
  width: 100%;
  height: 110px;
  margin: 8px 0 12px;
}
.ecg-line {
  stroke-dasharray: 230 1200;
  animation: ecg-sweep 4.5s linear infinite;
}
.vital-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  border-top: 1px solid rgba(111, 232, 165, 0.16);
}
.vital {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px 20px 2px 22px;
  border-left: 1px solid rgba(111, 232, 165, 0.16);
}
.vital:first-child {
  border-left: 0;
  padding-left: 0;
}
.vital-label {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #93ac9e;
}
.vital strong {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(2.6rem, 6vw, 5.4rem);
  line-height: 0.9;
  letter-spacing: -0.08em;
}
@keyframes ecg-sweep {
  from {
    stroke-dashoffset: 1200;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes live-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.15; }
}
@media (max-width: 760px) {
  .vitals-section {
    padding-bottom: 72px;
  }
  .monitor {
    padding: 16px 14px 20px;
    border-radius: 16px;
  }
  .monitor-top {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
  }
  .ecg {
    height: 80px;
  }
  .vital-grid {
    grid-template-columns: 1fr 1fr;
  }
  .vital {
    padding: 17px 10px 8px 12px;
    border-left: 0;
    border-top: 1px solid rgba(111, 232, 165, 0.14);
  }
  .vital:nth-child(even) {
    border-left: 1px solid rgba(111, 232, 165, 0.14);
  }
  .vital:nth-child(-n + 2) {
    border-top: 0;
  }
  .vital:nth-child(odd) {
    padding-left: 0;
  }
  .vital strong {
    font-size: clamp(2.4rem, 12vw, 3.8rem);
  }
}
</style>
