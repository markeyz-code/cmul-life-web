<script setup lang="ts">
defineProps<{
  variant: number;
  label: string;
}>();
</script>

<template>
  <svg class="story-art" viewBox="0 0 420 360" role="img" :aria-label="label">
    <template v-if="variant === 0">
      <rect width="420" height="360" fill="#C6F24E" />
      <g opacity="0.28" stroke="#0A1A15" stroke-width="3">
        <path d="M20 40h30M35 25v30M360 60h30M375 45v30M60 300h30M75 285v30M350 278h30M365 263v30" />
      </g>
      <g stroke="var(--outline)" stroke-width="4">
        <rect x="44" y="95" width="92" height="76" fill="#C9B6FF" />
        <rect x="286" y="70" width="88" height="86" fill="#FFD25A" />
        <rect x="288" y="218" width="86" height="68" fill="#F3EFE3" />
        <rect x="76" y="232" width="82" height="64" fill="#FF6B3D" />
      </g>
      <g font-family="Space Mono, monospace" font-size="11" font-weight="700" fill="var(--ink)" text-anchor="middle">
        <text x="90" y="139">LIBRARY</text>
        <text x="330" y="118">OPD</text>
        <text x="331" y="257">RECORDS</text>
        <text x="117" y="268">FOOD</text>
      </g>
      <path d="M98 280C126 250 190 246 202 198C214 150 166 117 226 92C267 76 304 94 333 104" fill="none" stroke="var(--outline)" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 21" />
      <circle cx="93" cy="282" r="22" fill="var(--paper)" stroke="var(--outline)" stroke-width="7" />
      <circle cx="338" cy="105" r="28" fill="#FF6B3D" stroke="var(--outline)" stroke-width="7" />
      <path d="M338 77V55" stroke="var(--outline)" stroke-width="5" />
      <path d="M338 55h26l-7 10 7 10h-26z" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
    </template>

    <template v-else-if="variant === 1">
      <rect width="420" height="360" fill="#C9B6FF" />
      <g opacity="0.32" stroke="#0A1A15" stroke-width="3">
        <path d="M28 40h30M43 25v30M350 316h30M365 301v30" />
      </g>
      <circle cx="324" cy="100" r="58" fill="var(--paper)" stroke="var(--outline)" stroke-width="6" />
      <path d="M324 54v46l30 18" fill="none" stroke="var(--outline)" stroke-width="7" stroke-linecap="round" />
      <g stroke="var(--outline)" stroke-width="5">
        <rect x="52" y="240" width="278" height="22" fill="#FF6B3D" />
        <rect x="72" y="192" width="72" height="48" fill="#FFD25A" />
        <rect x="80" y="164" width="56" height="28" fill="var(--paper)" />
        <rect x="156" y="178" width="80" height="62" fill="var(--deep-green)" />
        <rect x="248" y="154" width="62" height="86" fill="#FFFDF7" />
        <path d="M70 262v45M312 262v45" />
      </g>
      <g font-family="Space Mono, monospace" font-size="9" font-weight="700" fill="var(--ink)">
        <text x="88" y="216">ANATOMY</text>
        <text x="164" y="214" fill="var(--lime)">OSCE</text>
        <text x="258" y="202" transform="rotate(-90 258 202)">TIMED PAPER</text>
      </g>
      <g fill="none" stroke="var(--paper)" stroke-width="3">
        <path d="M172 196h48M172 208h36M172 220h44" />
      </g>
      <path d="M98 142c9-20 33-32 55-25 19 6 29 26 24 48" fill="none" stroke="var(--outline)" stroke-width="5" stroke-linecap="round" />
    </template>

    <template v-else-if="variant === 2">
      <rect width="420" height="360" fill="#FFD25A" />
      <g opacity="0.3" stroke="#0A1A15" stroke-width="3">
        <path d="M36 56h28M50 42v28M360 65h28M374 51v28M44 314h28M58 300v28" />
      </g>
      <g stroke="var(--outline)" stroke-width="5">
        <circle cx="116" cy="103" r="30" fill="#6E422C" />
        <path d="M85 101c1-27 14-43 34-43 20 0 32 14 31 38-19 1-43-2-65 5z" fill="#201913" />
        <circle cx="228" cy="77" r="27" fill="#8A5635" />
        <path d="M200 75c2-23 14-37 32-37 18 0 29 14 27 35-17 0-37-1-59 2z" fill="#1F4A3B" />
        <circle cx="328" cy="112" r="28" fill="#583522" />
        <path d="M300 108c2-25 14-37 30-37 19 0 31 15 28 38-13-5-38-6-58-1z" fill="#241C16" />
        <path d="M51 300v-72c0-27 19-43 46-43h70c26 0 43 17 43 43v72z" fill="#FF6B3D" />
        <path d="M170 300v-70c0-29 19-45 48-45h71c28 0 47 17 47 45v70z" fill="#C9B6FF" />
        <path d="M298 300v-63c0-23 17-36 42-36h37v99z" fill="#F3EFE3" />
      </g>
      <g font-family="Space Mono, monospace" font-size="9" font-weight="700" fill="var(--ink)">
        <text x="72" y="286">STUDY GROUP</text>
        <text x="190" y="286">WARD ROUND</text>
        <text x="318" y="286">QUEUE</text>
      </g>
      <g fill="var(--paper)" stroke="var(--outline)" stroke-width="4">
        <path d="M46 105h66a12 12 0 0 1 0 24H96l-8 13-4-13H46a12 12 0 0 1 0-24z" />
        <path d="M266 43h72a12 12 0 0 1 0 24h-15l-9 13-3-13h-45a12 12 0 0 1 0-24z" />
      </g>
      <g fill="var(--outline)">
        <circle cx="63" cy="117" r="3" />
        <circle cx="78" cy="117" r="3" />
        <circle cx="93" cy="117" r="3" />
      </g>
      <g fill="var(--deep-green)">
        <path d="M262 210c0-26 20-44 47-44s47 18 47 44v47h-94z" />
        <circle cx="307" cy="158" r="25" fill="#6E422C" stroke="var(--outline)" stroke-width="4" />
      </g>
    </template>

    <template v-else>
      <rect width="420" height="360" fill="#DFF4E8" />
      <g opacity="0.38" stroke="#0A1A15" stroke-width="3">
        <path d="M32 48h30M47 33v30M356 48h30M371 33v30M34 310h30M49 295v30M356 310h30M371 295v30" />
      </g>
      <path d="M210 44l112 44v88c0 74-44 112-112 140-68-28-112-66-112-140v-88z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="8" stroke-linejoin="round" />
      <path d="M210 76l80 32v70c0 52-31 80-80 101-49-21-80-49-80-101v-70z" fill="#3F8C7B" stroke="var(--outline)" stroke-width="5" />
      <path d="M190 158h40v36h36v40h-36v36h-40v-36h-36v-40h36z" fill="var(--paper)" stroke="var(--outline)" stroke-width="5" />
      <g fill="var(--lime)" stroke="var(--outline)" stroke-width="4">
        <circle cx="68" cy="145" r="24" />
        <circle cx="352" cy="145" r="24" />
      </g>
      <g fill="none" stroke="var(--outline)" stroke-width="5" stroke-linecap="round">
        <path d="M57 145l8 8 15-16M341 145l8 8 15-16" />
      </g>
      <text x="210" y="318" text-anchor="middle" font-family="Space Mono, monospace" font-size="12" font-weight="700" fill="var(--ink)">TRIAGE · PRIVACY · CONSENT · SBAR</text>
    </template>
  </svg>
</template>

<style scoped>
.story-art {
  width: 100%;
  height: 100%;
}
</style>
