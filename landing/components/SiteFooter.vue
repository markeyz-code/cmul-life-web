<script setup lang="ts">
const config = useRuntimeConfig();
const appUrl = computed(() => String(config.public.appUrl || '').replace(/\/$/, ''));
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner wrap">
      <a class="footer-brand" href="#top" aria-label="CMUL Life home">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M24 4l6 12 13 4-10 9 3 14-12-8-12 8 3-14-10-9 13-4z"
            fill="var(--lime)"
            stroke="var(--outline)"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
        </svg>
        <span>CMUL LIFE</span>
      </a>
      <nav aria-label="Footer navigation">
        <a href="/#story">Story</a>
        <a href="/survey">Survey</a>
        <a :href="`${appUrl}/privacy`">Privacy</a>
        <a :href="`${appUrl}/terms`">Terms</a>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--ink);
  color: rgba(243, 239, 227, 0.76);
  border-top: 4px solid var(--outline);
}
.footer-inner {
  min-height: 88px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--paper);
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  letter-spacing: -0.04em;
  text-decoration: none;
}
.footer-brand svg {
  width: 26px;
  height: 26px;
}
.site-footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: 26px;
}
.site-footer nav a {
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
}
.site-footer nav a:hover {
  color: var(--lime);
}
</style>
