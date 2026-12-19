<script setup lang="ts">
import { SURVEY_AUDIENCES, SURVEYS, surveyQuestionCount } from '~/data/surveys';

const config = useRuntimeConfig();
const isOpen = computed(() => String(config.public.surveyOpen) === 'true');
const entries = SURVEY_AUDIENCES.map((audience) => ({
  audience,
  title: SURVEYS[audience].shortLabel,
  path: SURVEYS[audience].path,
  count: surveyQuestionCount(audience),
  time: SURVEYS[audience].time,
}));
</script>

<template>
  <section class="survey-cta-section" aria-labelledby="survey-cta-heading">
    <div class="wrap">
      <div class="survey-cta-card reveal">
        <div class="survey-cta-copy">
          <span class="section-label">Shape the real guide</span>
          <h2 id="survey-cta-heading">Help us get the routes right.</h2>
          <p>
            We are collecting real experiences from students, staff, patients and department owners. Pick the survey that fits you. Every choice question has an Other answer if your answer is not listed.
          </p>
          <p class="survey-status" :class="{ open: isOpen }">
            {{ isOpen ? 'Surveys are accepting responses.' : 'Submissions are closed until approvals are complete. You can preview the forms.' }}
          </p>
          <a class="survey-home-link" href="/survey">Open all survey pages</a>
        </div>
        <ul class="survey-cta-list">
          <li v-for="entry in entries" :key="entry.audience">
            <a :href="entry.path">
              <span class="survey-cta-name">{{ entry.title }}</span>
              <span class="survey-cta-meta">{{ entry.count }} questions · {{ entry.time }}</span>
              <span class="survey-cta-arrow" aria-hidden="true">→</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.survey-cta-section {
  padding: 0 0 96px;
  background: var(--ink);
}
.survey-cta-card {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(28px, 5vw, 64px);
  align-items: start;
  padding: clamp(26px, 4vw, 48px);
  border: 4px solid var(--outline);
  border-radius: 24px;
  background: var(--deep-green);
  color: var(--paper);
  box-shadow: 8px 8px 0 var(--outline);
}
.section-label {
  display: inline-block;
  margin-bottom: 16px;
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lime);
}
.survey-cta-copy h2 {
  font-size: clamp(2.2rem, 4.3vw, 4rem);
  line-height: 0.92;
  letter-spacing: -0.06em;
}
.survey-cta-copy p {
  max-width: 560px;
  margin-top: 18px;
  color: #cfe0d2;
  font-size: 1rem;
  line-height: 1.5;
}
.survey-status {
  padding: 9px 13px;
  border: 2px solid #5c7c69;
  border-radius: 9px;
  background: rgba(10, 26, 21, 0.35);
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem !important;
  font-weight: 700;
  letter-spacing: 0.03em;
}
.survey-status.open {
  border-color: var(--lime);
  color: var(--lime);
}
.survey-home-link {
  display: inline-flex;
  margin-top: 20px;
  padding: 10px 20px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--lime);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
  box-shadow: 4px 4px 0 var(--outline);
}
.survey-cta-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  border-top: 2px solid #3e644f;
}
.survey-cta-list li {
  border-bottom: 2px solid #3e644f;
}
.survey-cta-list a {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 16px;
  align-items: center;
  padding: 14px 34px 14px 0;
  color: var(--paper);
  text-decoration: none;
}
.survey-cta-name {
  font-weight: 700;
  font-size: 0.98rem;
}
.survey-cta-meta {
  grid-column: 1;
  font-family: 'Space Mono', monospace;
  font-size: 0.54rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #a7bdae;
}
.survey-cta-arrow {
  grid-column: 2;
  grid-row: 1 / span 2;
  font-size: 1.2rem;
  color: var(--lime);
}
.survey-cta-list a:hover .survey-cta-name {
  color: var(--lime);
}
@media (max-width: 820px) {
  .survey-cta-card {
    grid-template-columns: 1fr;
    padding: 24px 18px;
    box-shadow: 5px 5px 0 var(--outline);
  }
  .survey-cta-section {
    padding-bottom: 72px;
  }
}
</style>
