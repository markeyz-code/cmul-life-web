<script setup lang="ts">
import type { SurveyAudience, SurveyDefinition, SurveyQuestion } from '~/data/surveys';

const props = defineProps<{
  survey: SurveyDefinition;
  audience: SurveyAudience;
}>();

const config = useRuntimeConfig();
const isOpen = computed(() => String(config.public.surveyOpen) === 'true');
const consent = ref(false);
const step = ref(0);
const showErrors = ref(false);
const submitting = ref(false);
const submitted = ref(false);
const receipt = ref('');
const receiptTime = ref('');
const errorMessage = ref('');
const cardTop = ref<HTMLElement | null>(null);

const single = reactive<Record<string, string>>({});
const multi = reactive<Record<string, string[]>>({});
const text = reactive<Record<string, string>>({});
const other = reactive<Record<string, string>>({});
const matrix = reactive<Record<string, Record<string, string>>>({});

const allQuestions = computed(() => props.survey.sections.flatMap((section) => section.questions));
const totalQuestions = computed(() => allQuestions.value.length);
const currentSection = computed(() => (step.value > 0 ? props.survey.sections[step.value - 1] : null));
const progress = computed(() =>
  props.survey.sections.length ? Math.min(100, Math.round((step.value / props.survey.sections.length) * 100)) : 0,
);
const partLabel = computed(() =>
  step.value === 0 ? 'Before you start' : `Section ${step.value} of ${props.survey.sections.length}`,
);

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resetState(): void {
  for (const key of Object.keys(single)) delete single[key];
  for (const key of Object.keys(multi)) delete multi[key];
  for (const key of Object.keys(text)) delete text[key];
  for (const key of Object.keys(other)) delete other[key];
  for (const key of Object.keys(matrix)) delete matrix[key];
  for (const question of allQuestions.value) {
    if (question.type === 'single') single[question.id] = '';
    if (question.type === 'multiple') multi[question.id] = [];
    if (question.type === 'text') text[question.id] = '';
    if (question.type === 'matrix') {
      matrix[question.id] = Object.fromEntries((question.matrixRows ?? []).map((row) => [row, '']));
    }
    if (question.options?.length) other[question.id] = '';
  }
  consent.value = false;
  step.value = 0;
  showErrors.value = false;
  submitted.value = false;
  receipt.value = '';
  errorMessage.value = '';
}

resetState();
watch(() => props.audience, resetState);

function otherSelected(question: SurveyQuestion): boolean {
  if (question.type === 'single') return single[question.id] === '__other__';
  if (question.type === 'multiple') return (multi[question.id] ?? []).includes('__other__');
  return false;
}

function isAnswered(question: SurveyQuestion): boolean {
  if (question.type === 'single') {
    const value = single[question.id];
    if (!value) return false;
    if (value === '__other__') return Boolean(other[question.id]?.trim());
    return true;
  }
  if (question.type === 'multiple') {
    const values = multi[question.id] ?? [];
    if (!values.length) return false;
    if (values.includes('__other__') && !other[question.id]?.trim()) return false;
    return true;
  }
  if (question.type === 'text') return Boolean(text[question.id]?.trim());
  if (question.type === 'matrix') {
    return (question.matrixRows ?? []).every((row) => Boolean(matrix[question.id]?.[row]));
  }
  return false;
}

function questionError(question: SurveyQuestion): string | null {
  if (question.type === 'single' && single[question.id] === '__other__' && !other[question.id]?.trim()) {
    return 'Please describe your Other answer.';
  }
  if (question.type === 'multiple' && (multi[question.id] ?? []).includes('__other__') && !other[question.id]?.trim()) {
    return 'Please describe your Other answer.';
  }
  if (question.required && !isAnswered(question)) {
    if (question.type === 'text') return 'Enter an answer.';
    if (question.type === 'matrix') return 'Complete every row.';
    return question.type === 'multiple' ? 'Select at least one answer.' : 'Select an answer.';
  }
  if (question.required && question.inputType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text[question.id]?.trim() ?? '')) {
    return 'Enter a valid email address.';
  }
  return null;
}

function focusQuestion(question: SurveyQuestion): void {
  nextTick(() => {
    const container = document.getElementById(`q-${question.id}`);
    container?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
    const firstField = container?.querySelector<HTMLElement>('input, textarea, select');
    firstField?.focus({ preventScroll: true });
  });
}

function scrollToCard(): void {
  nextTick(() => {
    cardTop.value?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });
}

function startSurvey(): void {
  showErrors.value = true;
  if (!consent.value) {
    nextTick(() => document.getElementById('survey-consent')?.focus());
    return;
  }
  showErrors.value = false;
  step.value = 1;
  scrollToCard();
}

function nextStep(): void {
  showErrors.value = true;
  const invalid = currentSection.value?.questions.find((question) => questionError(question));
  if (invalid) {
    focusQuestion(invalid);
    return;
  }
  if (step.value < props.survey.sections.length) {
    showErrors.value = false;
    step.value += 1;
    scrollToCard();
  }
}

function previousStep(): void {
  showErrors.value = false;
  if (step.value > 0) step.value -= 1;
  scrollToCard();
}

function buildAnswers(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const question of allQuestions.value) {
    if (question.type === 'single') {
      let value = single[question.id];
      if (value === '__other__') value = `Other: ${other[question.id]?.trim() ?? ''}`;
      if (value) result[question.id] = value;
    } else if (question.type === 'multiple') {
      const values = [...(multi[question.id] ?? [])];
      const otherIndex = values.indexOf('__other__');
      if (otherIndex !== -1) {
        values.splice(otherIndex, 1);
        const description = other[question.id]?.trim();
        if (description) values.push(`Other: ${description}`);
      }
      if (values.length) result[question.id] = values;
    } else if (question.type === 'text') {
      const value = text[question.id]?.trim();
      if (value) result[question.id] = value;
    } else if (question.type === 'matrix') {
      const values = matrix[question.id] ?? {};
      if (Object.values(values).some(Boolean)) result[question.id] = values;
    }
  }
  return result;
}

function friendlyError(error: unknown): string {
  const candidate = error as {
    statusCode?: number;
    statusMessage?: string;
    message?: string;
    data?: { message?: string | string[]; statusMessage?: string };
  };
  if (candidate?.statusCode === 403 || candidate?.data?.statusMessage === 'Forbidden') {
    return 'Submissions are currently closed. The forms will open after approvals are complete.';
  }
  const raw = candidate?.data?.message ?? candidate?.statusMessage ?? candidate?.message;
  const message = Array.isArray(raw) ? raw.join(' ') : raw;
  if (message && !/status code 500/i.test(String(message))) return String(message);
  return 'The survey could not be sent. Please check your connection and try again.';
}

async function sendSurvey(): Promise<void> {
  showErrors.value = true;
  if (!consent.value) {
    step.value = 0;
    nextTick(() => document.getElementById('survey-consent')?.focus());
    return;
  }
  const invalid = allQuestions.value.find((question) => questionError(question));
  if (invalid) {
    const sectionIndex = props.survey.sections.findIndex((section) =>
      section.questions.some((question) => question.id === invalid.id),
    );
    step.value = sectionIndex + 1;
    focusQuestion(invalid);
    return;
  }
  if (!isOpen.value || submitting.value) return;

  submitting.value = true;
  errorMessage.value = '';
  try {
    const response = await $fetch<{ id: string; receivedAt?: string }>('/api/survey', {
      method: 'POST',
      body: {
        audience: props.audience,
        consent: true,
        formVersion: '1.0',
        answers: buildAnswers(),
      },
    });
    receipt.value = response.id;
    receiptTime.value = response.receivedAt ?? new Date().toISOString();
    submitted.value = true;
    await nextTick();
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  } catch (error) {
    errorMessage.value = friendlyError(error);
  } finally {
    submitting.value = false;
  }
}

function advance(): void {
  if (step.value === 0) startSurvey();
  else if (step.value >= props.survey.sections.length) void sendSurvey();
  else nextStep();
}
</script>

<template>
  <div class="survey-form-page">
    <header class="survey-hero">
      <div class="wrap">
        <NuxtLink class="back-link" to="/survey">← All survey pages</NuxtLink>
        <span class="survey-eyebrow mono">Planning survey · v1.0</span>
        <h1>{{ survey.heading }}</h1>
        <p class="survey-description">{{ survey.description }}</p>
        <ul class="survey-meta mono" aria-label="Survey details">
          <li>{{ totalQuestions }} questions</li>
          <li>{{ survey.time }}</li>
          <li>{{ survey.privacyMode === 'named' ? 'Named official contact' : 'Anonymous' }}</li>
        </ul>
      </div>
    </header>

    <section class="survey-body">
      <div class="wrap">
        <div v-if="!isOpen && !submitted" class="closed-banner" role="status">
          <strong>Preview mode</strong>
          <span>Submissions are closed until the institutional, ethics and privacy approvals are complete. You can fill the form to review it, but it will not send.</span>
        </div>

        <div v-if="submitted" class="survey-success">
          <span class="survey-eyebrow mono">Response recorded</span>
          <h2>Thank you.</h2>
          <p v-if="survey.privacyMode === 'anonymous'">
            Your response has been stored without your name or contact details. Please do not send a second copy unless you want to add something new.
          </p>
          <p v-else>
            Your department contact and scope have been recorded. The team will follow up through the official contact provided.
          </p>
          <dl class="receipt">
            <div>
              <dt>Reference</dt>
              <dd>{{ receipt }}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{{ receiptTime }}</dd>
            </div>
          </dl>
          <p class="survey-small">
            This is not an official CMUL or LUTH survey. The answers will be grouped and used only for planning.
          </p>
          <NuxtLink class="primary-button" to="/survey">Back to survey pages</NuxtLink>
        </div>

        <form v-else ref="cardTop" class="survey-form-card" novalidate @submit.prevent="advance">
          <div class="progress-row">
            <div class="progress-meta">
              <span class="mono">{{ partLabel }}</span>
              <span class="mono">{{ progress }}%</span>
            </div>
            <div class="progress-rail" aria-hidden="true">
              <span :style="{ width: `${progress}%` }" />
            </div>
          </div>

          <div v-if="step === 0" class="consent-step">
            <h2>Before you start</h2>
            <div class="notice-card">
              <template v-if="survey.privacyMode === 'anonymous'">
                <p>
                  This is a planning survey for CMUL Life. Participation is voluntary. You can skip questions and stop at any time. Your answers will be grouped with others.
                </p>
                <ul>
                  <li>Do not write your name, student number, staff number, phone number, email address, hospital number, diagnosis or test results.</li>
                  <li>Do not include real patient stories, images, audio or other patient-identifiable details.</li>
                  <li>If a question does not list your answer, choose Other and write it in.</li>
                </ul>
              </template>
              <template v-else>
                <p>
                  This is a contact and content-scope form for department owners. It is not anonymous. Your name, role, office and official contact details will be stored securely so the project can follow up.
                </p>
                <ul>
                  <li>Do not include patient-identifiable data, clinical histories or staff private information.</li>
                  <li>Submitting this form is not final departmental approval. Official sign-off is recorded separately.</li>
                  <li>If an answer is not listed, choose Other and write it in.</li>
                </ul>
              </template>
            </div>

            <label class="consent-check" for="survey-consent">
              <input id="survey-consent" v-model="consent" type="checkbox" />
              <span>{{ survey.consentLabel }}</span>
            </label>
            <p v-if="showErrors && !consent" class="field-error" role="alert">Please confirm the consent statement before starting.</p>

            <div class="button-row">
              <button class="primary-button" type="submit">Start survey →</button>
            </div>
          </div>

          <fieldset v-else-if="currentSection" class="section-step">
            <legend class="section-heading">{{ currentSection.title }}</legend>
            <p v-if="showErrors && currentSection.questions.some((q) => questionError(q))" class="section-error" role="alert">
              Some required answers are missing. Check the highlighted questions below.
            </p>

            <div
              v-for="question in currentSection.questions"
              :id="`q-${question.id}`"
              :key="question.id"
              class="question-block"
              :class="{ invalid: showErrors && questionError(question) }"
            >
              <p class="question-legend">
                <span class="question-label">{{ question.label }}</span>
                <span v-if="question.required" class="required-mark">Required</span>
                <span v-else class="optional-mark">Optional</span>
              </p>
              <p v-if="question.note" class="question-note">{{ question.note }}</p>
              <p v-if="question.type === 'matrix'" class="question-note">
                1 = not confident, 2 = slightly, 3 = neutral, 4 = confident, 5 = very confident. Not used = you have not used that route.
              </p>

              <template v-if="question.type === 'single' || question.type === 'multiple'">
                <div class="options" role="group" :aria-label="question.label">
                  <template v-if="question.type === 'single'">
                    <label v-for="(option, index) in question.options ?? []" :key="option" class="option" :for="`${question.id}-${index}`">
                      <input
                        :id="`${question.id}-${index}`"
                        v-model="single[question.id]"
                        :name="question.id"
                        type="radio"
                        :value="option"
                      />
                      <span>{{ option }}</span>
                    </label>
                    <label class="option option-other" :for="`${question.id}-other`">
                      <input :id="`${question.id}-other`" v-model="single[question.id]" :name="question.id" type="radio" value="__other__" />
                      <span>Other (please specify)</span>
                    </label>
                  </template>
                  <template v-else>
                    <label v-for="(option, index) in question.options ?? []" :key="option" class="option" :for="`${question.id}-${index}`">
                      <input
                        :id="`${question.id}-${index}`"
                        v-model="multi[question.id]"
                        :name="question.id"
                        type="checkbox"
                        :value="option"
                      />
                      <span>{{ option }}</span>
                    </label>
                    <label class="option option-other" :for="`${question.id}-other`">
                      <input :id="`${question.id}-other`" v-model="multi[question.id]" :name="question.id" type="checkbox" value="__other__" />
                      <span>Other (please specify)</span>
                    </label>
                  </template>
                </div>
                <div v-if="otherSelected(question)" class="other-field">
                  <label :for="`${question.id}-other-text`">Your other answer</label>
                  <textarea
                    :id="`${question.id}-other-text`"
                    v-model="other[question.id]"
                    rows="2"
                    maxlength="1000"
                    placeholder="Type the answer that is not in the options."
                  />
                </div>
              </template>

              <template v-else-if="question.type === 'text'">
                <label class="sr-only" :for="`${question.id}-answer`">{{ question.label }}</label>
                <textarea
                  v-if="!question.short"
                  :id="`${question.id}-answer`"
                  v-model="text[question.id]"
                  rows="3"
                  maxlength="6000"
                />
                <input
                  v-else
                  :id="`${question.id}-answer`"
                  v-model="text[question.id]"
                  :type="question.inputType || 'text'"
                  maxlength="400"
                />
              </template>

              <template v-else-if="question.type === 'matrix'">
                <div class="matrix">
                  <div class="matrix-row matrix-head" aria-hidden="true">
                    <span>Route</span>
                    <span>Choose</span>
                  </div>
                  <div v-for="row in question.matrixRows ?? []" :key="row" class="matrix-row">
                    <label :for="`${question.id}-${row}`">{{ row }}</label>
                    <select :id="`${question.id}-${row}`" v-model="matrix[question.id][row]">
                      <option value="">Select</option>
                      <option v-for="scale in question.matrixScale ?? []" :key="scale" :value="scale">{{ scale }}</option>
                    </select>
                  </div>
                </div>
              </template>

              <p v-if="showErrors && questionError(question)" class="field-error" role="alert">{{ questionError(question) }}</p>
            </div>

            <div v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</div>

            <div class="button-row">
              <button class="secondary-button" type="button" @click="previousStep">← Back</button>
              <button
                class="primary-button"
                type="submit"
                :disabled="(step >= survey.sections.length && !isOpen) || submitting"
              >
                {{ submitting ? 'Sending…' : step >= survey.sections.length ? (isOpen ? 'Send response' : 'Submissions closed') : 'Next section →' }}
              </button>
            </div>
          </fieldset>

          <p class="form-footnote">
            This page does not save a draft. Refreshing clears answers. Your response is only sent when you press the send button on the last section.
          </p>
        </form>

        <p class="pilot-note">
          This is a planning kit page. It is not an official CMUL or LUTH survey, not medical advice, and not a place for patient-identifiable information.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.survey-form-page {
  background: var(--paper);
  color: var(--ink);
  min-height: 70vh;
}
.survey-hero {
  padding: 48px 0 50px;
  background:
    radial-gradient(circle at 82% 12%, rgba(198, 242, 78, 0.13), transparent 32%),
    var(--ink);
  color: var(--paper);
  border-bottom: 4px solid var(--outline);
}
.back-link {
  display: inline-block;
  margin-bottom: 36px;
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: none;
  text-transform: uppercase;
  color: #b9cabd;
}
.back-link:hover {
  color: var(--lime);
}
.survey-eyebrow {
  display: block;
  margin-bottom: 14px;
  font-size: 0.61rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lime);
}
.survey-hero h1 {
  max-width: 900px;
  font-size: clamp(2.4rem, 5.1vw, 4.6rem);
  line-height: 0.94;
  letter-spacing: -0.065em;
}
.survey-description {
  max-width: 720px;
  margin-top: 20px;
  color: #c8d7cc;
  font-size: clamp(1rem, 1.5vw, 1.16rem);
  line-height: 1.5;
}
.survey-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.survey-meta li {
  padding: 6px 11px;
  border: 2px solid #4a6957;
  border-radius: 999px;
}
.survey-body {
  padding: 42px 0 72px;
}
.closed-banner {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 18px;
  padding: 13px 16px;
  border: 3px solid var(--outline);
  border-radius: 9px;
  background: #ffe1d7;
  box-shadow: 4px 4px 0 var(--outline);
  font-size: 0.84rem;
  line-height: 1.4;
}
.closed-banner strong {
  font-family: 'Space Mono', monospace;
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.survey-form-card,
.survey-success {
  max-width: 920px;
  margin-inline: auto;
  padding: clamp(22px, 4vw, 42px);
  border: 4px solid var(--outline);
  border-radius: 18px;
  background: #fffdf7;
  box-shadow: 8px 8px 0 var(--outline);
  scroll-margin-top: 96px;
}
.progress-row {
  margin-bottom: 22px;
}
.progress-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #5d6b61;
}
.progress-rail {
  height: 10px;
  margin-top: 7px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: #dcd4c1;
  overflow: hidden;
}
.progress-rail span {
  display: block;
  height: 100%;
  background: var(--lime);
  border-right: 2px solid var(--outline);
  transition: width 0.25s ease;
}
.consent-step h2,
.survey-success h2 {
  font-size: clamp(1.9rem, 3.4vw, 2.7rem);
  line-height: 0.98;
  letter-spacing: -0.05em;
}
.notice-card {
  margin-top: 18px;
  padding: 16px 18px;
  border: 3px solid var(--outline);
  border-radius: 10px;
  background: #f1eadb;
  font-size: 0.9rem;
  line-height: 1.48;
}
.notice-card ul {
  margin-top: 10px;
  padding-left: 18px;
  list-style: disc;
}
.notice-card li + li {
  margin-top: 5px;
}
.consent-check {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-top: 18px;
  padding: 15px 17px;
  border: 3px solid var(--outline);
  border-radius: 10px;
  background: var(--lime);
  font-size: 0.87rem;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
}
.consent-check input {
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  margin-top: 1px;
  accent-color: var(--deep-green);
}
.section-step {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
.section-heading {
  width: 100%;
  font-size: clamp(1.65rem, 2.8vw, 2.25rem);
  line-height: 1.02;
  letter-spacing: -0.045em;
  color: var(--ink);
  padding: 0;
}
.section-error {
  margin-top: 10px;
  padding: 9px 12px;
  border-left: 5px solid var(--red);
  background: #ffece7;
  font-size: 0.83rem;
}
.question-block {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 2px dashed #c8beaa;
  scroll-margin-top: 110px;
}
.question-block.invalid {
  border-top-color: var(--red);
}
.question-legend {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
}
.question-label {
  max-width: 90%;
}
.required-mark,
.optional-mark {
  font-family: 'Space Mono', monospace;
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.required-mark {
  padding: 3px 8px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: var(--orange);
}
.optional-mark {
  color: #7b867c;
  font-weight: 400;
}
.question-note {
  margin-top: 6px;
  color: #5b6a5f;
  font-size: 0.79rem;
  line-height: 1.45;
}
.options {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 11px;
}
.option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 11px;
  border: 2px solid #d2c8b5;
  border-radius: 8px;
  background: #fdfaf2;
  font-size: 0.88rem;
  line-height: 1.35;
  cursor: pointer;
}
.option:hover {
  border-color: var(--outline);
  background: #f5f0e3;
}
.option input {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  margin-top: 2px;
  accent-color: var(--deep-green);
}
.option:has(input:checked) {
  border-color: var(--outline);
  background: #eff6d9;
  box-shadow: 2px 2px 0 var(--outline);
}
.option-other {
  background: #f6ecff;
}
.other-field {
  margin-top: 9px;
  padding: 12px;
  border: 2px solid var(--outline);
  border-radius: 8px;
  background: #fff8d9;
}
.other-field label {
  display: block;
  margin-bottom: 5px;
  font-family: 'Space Mono', monospace;
  font-size: 0.53rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
input[type='text'],
input[type='email'],
input[type='tel'],
textarea,
select {
  width: 100%;
  min-height: 40px;
  padding: 9px 11px;
  border: 2px solid var(--outline);
  border-radius: 7px;
  background: #fffdf7;
  color: var(--ink);
  font: inherit;
  font-size: 0.9rem;
  line-height: 1.4;
}
textarea {
  min-height: 84px;
  resize: vertical;
}
input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  outline: 3px solid var(--yellow);
  outline-offset: 2px;
}
.matrix {
  margin-top: 11px;
  border: 2px solid var(--outline);
  border-radius: 8px;
  overflow: hidden;
}
.matrix-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px;
  gap: 12px;
  align-items: center;
  padding: 8px 11px;
  border-top: 1px solid #d8cfbb;
  font-size: 0.84rem;
}
.matrix-head {
  border-top: 0;
  background: #e9e1d1;
  font-family: 'Space Mono', monospace;
  font-size: 0.54rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.matrix-row label {
  line-height: 1.3;
}
.matrix-row select {
  min-height: 36px;
  padding: 5px 8px;
}
.field-error {
  margin-top: 7px;
  color: #a82f1c;
  font-family: 'Space Mono', monospace;
  font-size: 0.61rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.form-alert {
  margin-top: 18px;
  padding: 12px 14px;
  border: 3px solid #a82f1c;
  border-radius: 8px;
  background: #ffe5df;
  color: #7e2012;
  font-size: 0.86rem;
  line-height: 1.45;
}
.button-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: space-between;
  margin-top: 26px;
}
.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 24px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  font-family: 'Space Mono', monospace;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: none;
  text-transform: uppercase;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.primary-button {
  background: var(--lime);
  color: var(--ink);
  box-shadow: 4px 4px 0 var(--outline);
}
.secondary-button {
  background: var(--paper);
  color: var(--ink);
}
.primary-button:hover:not(:disabled),
.secondary-button:hover {
  transform: translate(-2px, -2px);
  box-shadow: 5px 5px 0 var(--outline);
}
.primary-button:disabled {
  background: #d4d0c5;
  color: #6d766e;
  box-shadow: none;
  cursor: not-allowed;
}
.form-footnote {
  margin-top: 22px;
  color: #6f7b71;
  font-size: 0.73rem;
  line-height: 1.45;
}
.survey-success .primary-button {
  margin-top: 22px;
}
.survey-success p {
  max-width: 680px;
  margin-top: 14px;
  color: #44554a;
  line-height: 1.5;
}
.receipt {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 18px;
}
.receipt > div {
  min-width: 210px;
  padding: 10px 13px;
  border: 2px solid var(--outline);
  border-radius: 8px;
  background: #f1eadb;
}
.receipt dt {
  font-family: 'Space Mono', monospace;
  font-size: 0.53rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #68766c;
}
.receipt dd {
  margin: 4px 0 0;
  font-family: 'Space Mono', monospace;
  font-size: 0.68rem;
  overflow-wrap: anywhere;
}
.survey-small {
  font-size: 0.78rem !important;
}
.pilot-note {
  max-width: 900px;
  margin: 28px auto 0;
  color: #627166;
  font-size: 0.78rem;
  line-height: 1.5;
}
@media (max-width: 760px) {
  .survey-hero {
    padding: 32px 0 34px;
  }
  .back-link {
    margin-bottom: 26px;
  }
  .survey-body {
    padding: 26px 0 56px;
  }
  .survey-form-card,
  .survey-success {
    padding: 18px 14px;
    border-radius: 13px;
    box-shadow: 5px 5px 0 var(--outline);
    scroll-margin-top: 108px;
  }
  .question-legend {
    font-size: 0.93rem;
  }
  .question-label {
    max-width: 100%;
  }
  .matrix-row {
    grid-template-columns: 1fr 118px;
    font-size: 0.76rem;
    gap: 8px;
  }
  .button-row {
    flex-direction: column-reverse;
  }
  .button-row button {
    width: 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .progress-rail span {
    transition: none;
  }
  .primary-button,
  .secondary-button {
    transition: none;
  }
}
</style>
