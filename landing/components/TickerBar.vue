<script setup lang="ts">
import { TICKER_ITEMS } from '~/data/sample';
</script>

<template>
  <section class="ticker-section" aria-label="Game rewards and reminders">
    <div class="ticker-viewport">
      <div class="ticker-track ambient">
        <div v-for="copy in 2" :key="copy" class="ticker-copy" :aria-hidden="copy === 2 ? 'true' : undefined">
          <template v-for="item in TICKER_ITEMS" :key="`${copy}-${item}`">
            <span class="ticker-item">{{ item }}</span>
            <span class="ticker-dot" aria-hidden="true">·</span>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ticker-section {
  overflow: hidden;
  background: var(--lime);
  border-top: 4px solid var(--outline);
  border-bottom: 4px solid var(--outline);
}
.ticker-viewport {
  overflow: hidden;
  padding: 15px 0;
}
.ticker-track {
  display: flex;
  width: max-content;
  animation: ticker-scroll 30s linear infinite;
}
.ticker-copy {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
}
.ticker-item {
  font-family: 'Space Mono', monospace;
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--ink);
}
.ticker-dot {
  margin: 0 18px;
  font-size: 1rem;
  font-weight: 700;
}
@keyframes ticker-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .ticker-track {
    animation: none;
    flex-wrap: wrap;
    width: 100%;
  }
  .ticker-copy:last-child {
    display: none;
  }
  .ticker-copy:first-child {
    flex-wrap: wrap;
    padding-inline: 16px;
  }
}
</style>
