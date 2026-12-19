<script setup lang="ts">
const config = useRuntimeConfig();
const appUrl = computed(() => String(config.public.appUrl || '').replace(/\/$/, ''));
const progress = usePageProgress();
const route = useRoute();

const sectionLinks = [
  { label: 'Play modes', hash: '#characters' },
  { label: 'How it works', hash: '#how' },
  { label: 'Demo', hash: '#demo' },
  { label: 'Story', hash: '#story' },
];

function followSection(event: MouseEvent, hash: string): void {
  if (route.path !== '/') return;
  event.preventDefault();
  const target = document.querySelector(hash);
  if (!target) return;
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', hash);
}
</script>

<template>
  <header class="site-header">
    <div class="header-inner wrap">
      <a class="brand" href="#top" aria-label="CMUL Life home">
        <svg class="brand-mark" viewBox="0 0 48 48" role="img" aria-label="CMUL Life star mark">
          <path
            d="M24 4l6 12 13 4-10 9 3 14-12-8-12 8 3-14-10-9 13-4z"
            fill="var(--lime)"
            stroke="var(--outline)"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <circle cx="24" cy="23" r="4" fill="var(--outline)" />
        </svg>
        <span class="brand-text"><span>CMUL</span> <span class="life">LIFE</span></span>
      </a>

      <nav class="main-nav" aria-label="Main navigation">
        <a
          v-for="link in sectionLinks"
          :key="link.hash"
          :href="`/${link.hash}`"
          @click="followSection($event, link.hash)"
        >
          {{ link.label }}
        </a>
        <a href="/survey" :aria-current="route.path.startsWith('/survey') ? 'page' : undefined">Survey</a>
      </nav>

      <a class="signup" :href="`${appUrl}/login?mode=signup`">Sign up free</a>
    </div>
    <div class="progress-track" aria-hidden="true">
      <span class="progress-fill" :style="{ transform: `scaleX(${progress})` }" />
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 80;
  background: var(--ink);
  color: var(--paper);
  border-bottom: 4px solid var(--outline);
}
.header-inner {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 20px;
  min-height: 72px;
  padding-block: 10px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  justify-self: start;
}
.brand-mark {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
}
.brand-text {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 1.28rem;
  letter-spacing: -0.055em;
  line-height: 1;
  color: var(--paper);
}
.brand-text .life {
  margin-left: 0.06em;
  color: var(--lime);
}
.main-nav {
  display: flex;
  justify-content: center;
  gap: clamp(14px, 3vw, 34px);
  min-width: 0;
}
.main-nav a {
  font-family: 'Space Mono', monospace;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
  color: rgba(243, 239, 227, 0.78);
  white-space: nowrap;
  padding: 8px 2px;
  transition: color 0.2s ease;
}
.main-nav a:hover {
  color: var(--lime);
}
.signup {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 8px 20px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 4px 4px 0 var(--outline);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.signup:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--outline);
}
.progress-track {
  height: 4px;
  background: var(--deep-green);
  overflow: hidden;
}
.progress-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--lime);
  transform-origin: left center;
  transform: scaleX(0);
}

@media (max-width: 820px) {
  .header-inner {
    grid-template-columns: 1fr auto;
    gap: 10px;
    min-height: 64px;
    padding-block: 8px;
  }
  .main-nav {
    grid-column: 1 / -1;
    grid-row: 2;
    justify-content: flex-start;
    gap: 22px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .main-nav::-webkit-scrollbar {
    display: none;
  }
  .signup {
    min-height: 36px;
    padding: 6px 16px;
    font-size: 0.8rem;
  }
  .brand-mark {
    width: 32px;
    height: 32px;
  }
  .brand-text {
    font-size: 1.12rem;
  }
}
</style>
