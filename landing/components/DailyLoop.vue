<script setup lang="ts">
import { DAILY_DOSES } from '~/data/sample';
</script>

<template>
  <section class="daily-section" aria-labelledby="daily-heading">
    <div class="wrap daily-layout">
      <div class="daily-copy reveal">
        <span class="section-label">The daily loop</span>
        <h2 id="daily-heading">Take it one shift at a time.</h2>
        <p>Four doses a day. Skip one and your needs bars will let you know.</p>
      </div>

      <div class="rx-pad reveal" aria-label="Sample daily loop prescription">
        <div class="rx-top">
          <span class="rx" aria-hidden="true">Rx</span>
          <span class="mono patient">Patient: you</span>
        </div>
        <div class="rx-rule" aria-hidden="true" />
        <div v-for="(dose, index) in DAILY_DOSES" :key="dose.dose" class="rx-row">
          <span class="mono dose">{{ dose.dose }}</span>
          <div>
            <h3>{{ dose.title }}</h3>
            <p>{{ dose.body }}</p>
          </div>
          <span v-if="index < DAILY_DOSES.length - 1" class="row-line" aria-hidden="true" />
        </div>
        <div class="stamp" aria-label="Repeat daily">
          <span>Repeat daily</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.daily-section {
  position: relative;
  padding: 110px 0 120px;
  background:
    radial-gradient(circle at 80% 20%, rgba(198, 242, 78, 0.09), transparent 28%),
    var(--deep-green);
  color: var(--paper);
}
.daily-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: clamp(36px, 6vw, 90px);
  align-items: center;
}
.section-label {
  display: inline-block;
  margin-bottom: 18px;
  font-family: 'Space Mono', monospace;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--lime);
}
.daily-copy h2 {
  font-size: clamp(2.7rem, 5.2vw, 4.7rem);
  line-height: 0.95;
  letter-spacing: -0.065em;
}
.daily-copy p {
  max-width: 360px;
  margin-top: 22px;
  color: #c4d6c6;
  font-size: 1.02rem;
  line-height: 1.5;
}
.rx-pad {
  position: relative;
  padding: clamp(28px, 4vw, 48px) clamp(24px, 5vw, 58px) clamp(48px, 6vw, 72px);
  border: 4px solid var(--outline);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: 8px 8px 0 rgba(6, 17, 14, 0.7);
  transform: rotate(-1.2deg);
}
.rx-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.rx {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(3.5rem, 8vw, 6.2rem);
  font-weight: 700;
  font-style: italic;
  line-height: 0.8;
  letter-spacing: -0.08em;
}
.patient {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #5d665b;
}
.rx-rule {
  height: 3px;
  margin: 18px 0 22px;
  background: var(--ink);
}
.rx-row {
  position: relative;
  display: grid;
  grid-template-columns: 70px 1fr;
  gap: 14px;
  padding: 15px 0 19px;
}
.dose {
  padding-top: 2px;
  font-size: 0.53rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #6f776d;
}
.rx-row h3 {
  font-size: clamp(1.4rem, 2.5vw, 2rem);
  line-height: 1;
  letter-spacing: -0.05em;
}
.rx-row p {
  margin-top: 7px;
  color: #4b5a4f;
  font-size: 0.87rem;
  line-height: 1.4;
}
.row-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  border-bottom: 2px dashed #bdb5a2;
}
.stamp {
  position: absolute;
  right: clamp(16px, 3vw, 34px);
  bottom: clamp(16px, 3vw, 28px);
  padding: 7px 15px;
  border: 3px solid var(--red);
  border-radius: 4px;
  color: var(--red);
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transform: rotate(-8deg);
  background: rgba(243, 239, 227, 0.85);
}
@media (max-width: 900px) {
  .daily-layout {
    grid-template-columns: 1fr;
  }
  .daily-copy p {
    max-width: 560px;
  }
  .rx-pad {
    max-width: 680px;
    width: 100%;
    margin-inline: auto;
  }
}
@media (max-width: 560px) {
  .daily-section {
    padding: 78px 0 86px;
  }
  .rx-pad {
    transform: rotate(-0.7deg);
    box-shadow: 5px 5px 0 rgba(6, 17, 14, 0.7);
    padding-bottom: 58px;
  }
  .rx-row {
    grid-template-columns: 52px 1fr;
    gap: 9px;
    padding: 13px 0 17px;
  }
  .rx-row p {
    font-size: 0.8rem;
  }
  .stamp {
    right: 12px;
    bottom: 14px;
    font-size: 0.58rem;
  }
}
</style>
