<script setup lang="ts">
import { SURVEYS, type SurveyAudience } from '~/data/surveys';

const route = useRoute();
const audience = computed(() => String(route.params.audience) as SurveyAudience);
const survey = computed(() => SURVEYS[audience.value] ?? null);

if (!survey.value) {
  throw createError({ statusCode: 404, statusMessage: 'Survey not found' });
}

useHead({
  title: `${survey.value.heading} | CMUL Life`,
  meta: [
    { name: 'description', content: survey.value.description },
    { name: 'robots', content: 'noindex,nofollow' },
  ],
});
</script>

<template>
  <SurveyForm v-if="survey" :key="audience" :survey="survey" :audience="audience" />
</template>
