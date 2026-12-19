<script setup lang="ts">
const route = useRoute();

onMounted(() => {
  if (!route.hash) return;
  nextTick(() => {
    window.setTimeout(() => {
      const target = document.querySelector(route.hash);
      if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 80);
  });
});

useHead({
  title: 'CMUL Life',
  meta: [
    {
      name: 'description',
      content: 'A gamified navigation demo for the College of Medicine, University of Lagos and LUTH in Idi-Araba. Unofficial educational sample.',
    },
  ],
});
</script>

<template>
  <div>
    <HeroSection />
    <PlayableMap />
    <CampusVitals />
    <TickerBar />
    <InsideGame />
    <CharacterSelect />
    <StoryPin />
    <DailyLoop />
    <DemoPass />
    <SurveyCTA />
    <HazardNotice />
  </div>
</template>
