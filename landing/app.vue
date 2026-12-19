<script setup lang="ts">
import { onGameSound } from '~/composables/useGame';

const { paused } = useMotion();
const { play } = useSound();
let stopSoundListener: (() => void) | undefined;

onMounted(() => {
  stopSoundListener = onGameSound((event) => play(event));
});
onBeforeUnmount(() => {
  stopSoundListener?.();
});
</script>

<template>
  <div id="top" class="site" :class="{ 'motion-paused': paused }">
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteTopStrip />
    <SiteHeader />
    <main id="main">
      <HeroSection />
      <PlayableMap />
      <CampusVitals />
      <TickerBar />
      <InsideGame />
      <CharacterSelect />
      <StoryPin />
      <DailyLoop />
      <DemoPass />
      <HazardNotice />
    </main>
    <SiteFooter />
  </div>
</template>
