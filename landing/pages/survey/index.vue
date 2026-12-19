<script setup lang="ts">
import { SURVEY_AUDIENCES, SURVEYS, surveyQuestionCount } from '~/data/surveys';

const config = useRuntimeConfig();
const isOpen = computed(() => String(config.public.surveyOpen) === 'true');
const accents: Record<string, string> = {
  students: 'var(--lime)',
  staff: 'var(--orange)',
  patients: 'var(--yellow)',
  departments: 'var(--lilac)',
};
const cards = SURVEY_AUDIENCES.map((audience) => ({
  audience,
  ...SURVEYS[audience],
  count: surveyQuestionCount(audience),
  accent: accents[audience],
}));

useHead({
  title: 'Stakeholder surveys | CMUL Life',
  meta: [
    { name: 'description', content: 'Anonymous planning surveys for students, staff, patients and caregivers, plus a department content-owner contact form.' },
    { name: 'robots', content: 'noindex,nofollow' },
  ],
});
</script>

<template>
  <div class="survey-index">
    <section class="survey-index-hero" aria-labelledby="survey-index-heading">
      <div class="wrap">
        <a class="back-link" href="/">Back to CMUL Life</a>
        <span class="eyebrow">Help shape the real guide</span>
        <h1 id="survey-index-heading">Tell us what the campus and hospital are really like.</h1>
        <p class="survey-index-intro">
          We are collecting experiences for a future, approved version of CMUL Life. Pick the form that fits you. Every choice question has an Other answer if your answer is not listed.
        </p>
        <p class="survey-index-timeout">
          Use the official channels and approval notice in the questionnaire kit. Do not include patient names, hospital numbers, diagnoses or medical history.
        </p>
      </div>
    </section>

    <section class="survey-index-body" aria-label="Survey forms">
      <div class="wrap">
        <div class="survey-state" :class="{ open: isOpen }" role="status">
          <strong>{{ isOpen ? 'Surveys are open.' : 'Submissions are closed for now.' }}</strong>
          <span v-if="!isOpen">
            The forms are visible so you can preview them. Responses stay closed until institutional, ethics and privacy approvals are complete.
          </span>
          <span v-else>
            Your answers are sent to the CMUL Life API and stored in the project database. Use the official survey link.
          </span>
        </div>

        <div class="survey-card-grid">
          <article v-for="card in cards" :key="card.audience" class="survey-card" :style="{ '--accent': card.accent }">
            <span class="survey-card-label mono">{{ card.shortLabel }}</span>
            <h2>{{ card.heading }}</h2>
            <p>{{ card.description }}</p>
            <dl class="survey-card-meta">
              <div>
                <dt>Time</dt>
                <dd>{{ card.time }}</dd>
              </div>
              <div>
                <dt>Questions</dt>
                <dd>{{ card.count }}</dd>
              </div>
              <div>
                <dt>Privacy</dt>
                <dd>{{ card.privacyMode === 'named' ? 'Official contact details' : 'Anonymous' }}</dd>
              </div>
            </dl>
            <NuxtLink class="survey-card-button" :to="card.path">
              Open this form
              <span aria-hidden="true">→</span>
            </NuxtLink>
          </article>
        </div>

        <p class="survey-index-note">
          This page is a planning tool. It is not an official CMUL or LUTH survey, and it is not medical advice. Every form should be reviewed before it is sent to patients or staff.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.survey-index {
  background: var(--paper);
  min-height: 70vh;
  color: var(--ink);
}
.survey-index-hero {
  padding: 52px 0 56px;
  background:
    radial-gradient(circle at 80% 20%, rgba(198, 242, 78, 0.13), transparent 30%),
    var(--ink);
  color: var(--paper);
  border-bottom: 4px solid var(--outline);
}
.back-link {
  display: inline-block;
  margin-bottom: 42px;
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
  color: #b8c9bd;
}
.back-link:hover {
  color: var(--lime);
}
.eyebrow {
  display: block;
  margin-bottom: 16px;
  font-family: 'Space Mono', monospace;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lime);
}
.survey-index-hero h1 {
  max-width: 960px;
  font-size: clamp(2.6rem, 5.6vw, 5.3rem);
  line-height: 0.94;
  letter-spacing: -0.065em;
}
.survey-index-intro {
  max-width: 720px;
  margin-top: 24px;
  color: #cbd9ce;
  font-size: clamp(1rem, 1.5vw, 1.18rem);
  line-height: 1.55;
}
.survey-index-timeout {
  max-width: 700px;
  margin-top: 18px;
  color: #a7bdae;
  font-size: 0.82rem;
  line-height: 1.5;
}
.survey-index-body {
  padding: 56px 0 88px;
}
.survey-state {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 900px;
  margin-bottom: 24px;
  padding: 14px 17px;
  border: 3px solid var(--outline);
  border-radius: 10px;
  background: #ffe1d7;
  box-shadow: 4px 4px 0 var(--outline);
  font-size: 0.86rem;
  line-height: 1.4;
}
.survey-state.open {
  background: var(--lime);
}
.survey-state strong {
  font-family: 'Space Mono', monospace;
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.survey-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}
.survey-card {
  display: flex;
  flex-direction: column;
  padding: 24px 24px 20px;
  border: 4px solid var(--outline);
  border-radius: 18px;
  background: #fffdf7;
  box-shadow: 7px 7px 0 var(--outline);
  border-top: 14px solid var(--accent);
}
.survey-card-label {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #56675b;
}
.survey-card h2 {
  margin-top: 12px;
  font-size: clamp(1.5rem, 2.2vw, 2rem);
  line-height: 1;
  letter-spacing: -0.045em;
}
.survey-card p {
  margin-top: 12px;
  color: #425449;
  font-size: 0.96rem;
  line-height: 1.5;
}
.survey-card-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin: 22px 0 20px;
  padding-top: 16px;
  border-top: 2px dashed #c9c0ad;
}
.survey-card-meta dt {
  font-family: 'Space Mono', monospace;
  font-size: 0.5rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #68766c;
}
.survey-card-meta dd {
  margin: 4px 0 0;
  font-size: 0.8rem;
  font-weight: 700;
}
.survey-card-button {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  align-self: flex-start;
  gap: 22px;
  margin-top: auto;
  padding: 10px 18px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
  box-shadow: 4px 4px 0 var(--outline);
}
.survey-card-button:hover {
  background: var(--lime);
  color: var(--ink);
}
.survey-index-note {
  max-width: 820px;
  margin-top: 38px;
  color: #4f6054;
  font-size: 0.83rem;
  line-height: 1.5;
}
@media (max-width: 820px) {
  .survey-index-hero {
    padding: 36px 0 42px;
  }
  .back-link {
    margin-bottom: 28px;
  }
  .survey-card-grid {
    grid-template-columns: 1fr;
  }
  .survey-index-body {
    padding: 36px 0 64px;
  }
  .survey-card {
    box-shadow: 5px 5px 0 var(--outline);
  }
}
@media (max-width: 420px) {
  .survey-card-meta {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}
</style>
