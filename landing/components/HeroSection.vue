<script setup lang="ts">
const { paused, toggleMotion } = useMotion();
const { enabled, toggleSound } = useSound();
const progress = usePageProgress();
</script>

<template>
  <section class="hero" aria-labelledby="hero-heading">
    <HeroScene />

    <div class="hero-copy">
      <span class="hero-pill">Unofficial sample world</span>
      <div class="hero-title-layer">
        <h1 id="hero-heading" class="hero-logo">
          <span>CMUL</span> <span class="life">LIFE</span>
        </h1>
      </div>
      <p class="hero-line">
        Freshers, never get caught un-fresh. Play your way through orientation and find your way around CMUL.
      </p>
      <div class="hero-actions">
        <a class="pill-button pill-lime" href="#play">Play now</a>
        <a class="pill-button pill-outline" href="#how">How it works</a>
      </div>
    </div>

    <a class="daily-tab" href="#play" aria-label="Daily run is live. Play now">
      <span>
        <strong>Daily run is live</strong>
        <em>Play now</em>
      </span>
      <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
        <circle cx="30" cy="30" r="27" fill="var(--lilac)" stroke="var(--outline)" stroke-width="4" />
        <circle cx="21" cy="25" r="3" fill="var(--outline)" />
        <circle cx="39" cy="25" r="3" fill="var(--outline)" />
        <path d="M19 36c6 7 16 7 22 0" fill="none" stroke="var(--outline)" stroke-width="4" stroke-linecap="round" />
      </svg>
    </a>

    <div class="hero-bottom">
      <button
        type="button"
        class="round-control"
        :aria-pressed="paused"
        :aria-label="paused ? 'Resume ambient motion' : 'Pause ambient motion'"
        @click="toggleMotion"
      >
        {{ paused ? 'PLAY' : 'PAUSE' }}
      </button>
      <button
        type="button"
        class="round-control"
        :aria-pressed="enabled"
        :aria-label="enabled ? 'Mute sound' : 'Enable sound'"
        @click="toggleSound"
      >
        SOUND
      </button>
      <span class="scroll-label">Scroll to explore · Tap sound</span>
      <span class="hero-progress" aria-hidden="true">
        <span :style="{ transform: `scaleX(${progress})` }" />
      </span>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  height: 880px;
  isolation: isolate;
  overflow: hidden;
  background:
    linear-gradient(180deg, #65c7f2 0%, #99e3f6 46%, #f1d898 57%, #9dbf70 58%, #6a9f4c 100%);
  border-bottom: 4px solid var(--outline);
  view-timeline-name: --hero-scroll;
  view-timeline-axis: block;
}
.hero-copy {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 18px 0;
  text-align: center;
}
.hero-pill {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 5px 18px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--lilac);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  box-shadow: 4px 4px 0 var(--outline);
}
.hero-title-layer {
  width: 100%;
}
.hero-logo {
  margin-top: 26px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(3.3rem, 10vw, 12rem);
  font-weight: 700;
  line-height: 0.82;
  letter-spacing: -0.075em;
  font-weight: 700;
  color: var(--paper);
  -webkit-text-stroke: 5px var(--outline);
  paint-order: stroke fill;
  text-shadow: 8px 8px 0 rgba(10, 26, 21, 0.3);
  white-space: nowrap;
}
.hero-logo .life {
  color: var(--lime);
}
.hero-line {
  max-width: 680px;
  margin-top: 22px;
  padding: 12px 22px;
  border: 2px solid rgba(255, 253, 247, 0.25);
  border-radius: 14px;
  background: rgba(14, 31, 26, 0.72);
  color: var(--paper);
  font-size: clamp(1rem, 2vw, 1.37rem);
  font-weight: 500;
  line-height: 1.35;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 18px;
}
.pill-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 10px 26px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  box-shadow: 5px 5px 0 var(--outline);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.pill-button:hover {
  transform: translate(-2px, -2px);
  box-shadow: 7px 7px 0 var(--outline);
}
.pill-lime {
  background: var(--lime);
  color: var(--ink);
}
.pill-outline {
  background: rgba(14, 31, 26, 0.74);
  color: var(--paper);
}
.daily-tab {
  position: absolute;
  top: 44%;
  right: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px 10px 16px;
  border: 3px solid var(--outline);
  border-right: 0;
  border-radius: 20px 0 0 20px;
  background: var(--deep-green);
  color: var(--paper);
  text-decoration: none;
  box-shadow: 4px 4px 0 var(--outline);
}
.daily-tab span {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.daily-tab strong {
  font-size: 0.72rem;
  line-height: 1.2;
}
.daily-tab em {
  align-self: flex-start;
  padding: 4px 12px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.57rem;
  font-style: normal;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.hero-bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 18px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 22px;
  color: var(--paper);
  font-family: 'Space Mono', monospace;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.round-control[aria-pressed="true"] {
  background: var(--lime);
}
.round-control {
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  box-shadow: 4px 4px 0 var(--outline);
}
.scroll-label {
  margin-left: 4px;
  white-space: nowrap;
}
.hero-progress {
  flex: 1;
  height: 8px;
  border: 2px solid var(--outline);
  border-radius: 999px;
  background: rgba(255, 253, 247, 0.38);
  overflow: hidden;
}
.hero-progress span {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--paper);
  transform-origin: left center;
  transform: scaleX(0);
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .hero-title-layer {
      animation: hero-copy-exit linear both;
      animation-timeline: --hero-scroll;
      animation-range: exit 0% exit 80%;
    }
    .hero :deep(.hero-sky-layer) {
      animation: hero-sky-exit linear both;
      animation-timeline: --hero-scroll;
      animation-range: exit 0% exit 100%;
    }
    .hero :deep(.hero-skyline-layer) {
      animation: hero-skyline-exit linear both;
      animation-timeline: --hero-scroll;
      animation-range: exit 0% exit 100%;
    }
    .hero :deep(.hero-buildings-layer) {
      animation: hero-buildings-exit linear both;
      animation-timeline: --hero-scroll;
      animation-range: exit 0% exit 100%;
    }
    .hero :deep(.hero-foreground-layer) {
      animation: hero-foreground-exit linear both;
      animation-timeline: --hero-scroll;
      animation-range: exit 0% exit 100%;
    }
  }
}

@keyframes hero-copy-exit {
  to {
    transform: translateY(100px);
    opacity: 0;
  }
}
@keyframes hero-sky-exit {
  to {
    transform: translateY(42px);
  }
}
@keyframes hero-skyline-exit {
  to {
    transform: translateY(18px);
  }
}
@keyframes hero-buildings-exit {
  to {
    transform: translateY(4px);
  }
}
@keyframes hero-foreground-exit {
  to {
    transform: translateY(-28px);
  }
}

@media (max-width: 760px) {
  .hero {
    height: 880px;
  }
  .hero-copy {
    padding-top: 32px;
  }
  .hero-line {
    max-width: 380px;
    padding: 10px 14px;
    font-size: 0.94rem;
  }
  .hero-logo {
    -webkit-text-stroke-width: 3px;
    text-shadow: 5px 5px 0 rgba(10, 26, 21, 0.3);
  }
  .daily-tab {
    top: auto;
    bottom: 104px;
    padding: 7px 7px 7px 12px;
  }
  .daily-tab svg {
    width: 44px;
    height: 44px;
  }
  .daily-tab strong {
    font-size: 0.64rem;
  }
  .hero-bottom {
    flex-wrap: wrap;
    gap: 8px;
    padding: 0 14px;
    bottom: 12px;
  }
  .round-control {
    width: 42px;
    height: 42px;
    font-size: 0.48rem;
  }
  .scroll-label {
    display: none;
  }
  .hero-progress {
    flex-basis: 100%;
    order: 3;
    height: 6px;
  }
}
</style>
