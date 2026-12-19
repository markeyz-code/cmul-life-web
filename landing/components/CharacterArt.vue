<script setup lang="ts">
import type { CharacterId } from '~/data/sample';

defineProps<{
  id: CharacterId;
  label: string;
}>();
</script>

<template>
  <svg class="character-art" viewBox="0 0 220 220" role="img" :aria-label="label">
    <g class="character-bob ambient">
      <template v-if="id === 'student'">
        <path d="M59 217c2-39 20-58 51-58s49 19 51 58z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="5" />
        <path d="M92 156l18 27 18-27 8 4-20 34h-12l-20-34z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
        <path d="M88 164c-15 8-20 29-18 53M132 164c15 8 20 29 18 53" fill="none" stroke="var(--outline)" stroke-width="4" />
        <circle cx="110" cy="86" r="36" fill="#74452C" stroke="var(--outline)" stroke-width="5" />
        <path d="M74 86c-4-34 18-55 42-55 30 0 45 20 39 52-13-8-22-22-25-36-14 19-35 29-56 31z" fill="#241D17" stroke="var(--outline)" stroke-width="5" />
        <path d="M67 94c-14-2-16 22 3 26M153 94c14-2 16 22-3 26" fill="#74452C" stroke="var(--outline)" stroke-width="5" />
        <circle cx="97" cy="90" r="4" fill="var(--outline)" />
        <circle cx="124" cy="90" r="4" fill="var(--outline)" />
        <path d="M99 105c7 8 16 8 23 0" fill="none" stroke="var(--outline)" stroke-width="4" stroke-linecap="round" />
        <path d="M108 84c3-4 8-4 11 0" fill="none" stroke="var(--outline)" stroke-width="3" stroke-linecap="round" />
        <path d="M84 153c7 17 45 17 52 0" fill="none" stroke="var(--outline)" stroke-width="4" />
        <path d="M144 166c7 16 6 34-2 48" fill="none" stroke="var(--outline)" stroke-width="4" />
        <circle cx="144" cy="166" r="10" fill="var(--lime)" stroke="var(--outline)" stroke-width="4" />
        <circle cx="144" cy="166" r="3" fill="var(--outline)" />
        <rect x="67" y="195" width="21" height="18" rx="4" fill="var(--lime)" stroke="var(--outline)" stroke-width="3" />
      </template>

      <template v-else-if="id === 'patient'">
        <path d="M56 217c3-42 22-61 54-61 33 0 52 19 55 61z" fill="#A7DDF0" stroke="var(--outline)" stroke-width="5" />
        <path d="M87 159l23 28 23-28" fill="#A7DDF0" stroke="var(--outline)" stroke-width="4" />
        <circle cx="110" cy="84" r="36" fill="#5B3524" stroke="var(--outline)" stroke-width="5" />
        <path d="M75 82c1-29 16-48 40-48 25 0 38 17 35 43-22 1-50-7-75 5z" fill="#2B1D15" stroke="var(--outline)" stroke-width="5" />
        <path d="M73 75c22-6 48-1 73 5l3-14c-22-10-52-11-79 1z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
        <path d="M120 62l14-7" stroke="var(--orange)" stroke-width="4" />
        <path d="M67 94c-13-1-15 21 3 25M153 94c13-1 15 21-3 25" fill="#5B3524" stroke="var(--outline)" stroke-width="5" />
        <circle cx="97" cy="91" r="4" fill="var(--outline)" />
        <circle cx="124" cy="91" r="4" fill="var(--outline)" />
        <path d="M99 106c7 6 15 6 22 0" fill="none" stroke="var(--outline)" stroke-width="4" stroke-linecap="round" />
        <path d="M72 168c-11 12-13 26-10 36l20 8s9-24 5-44z" fill="#A7DDF0" stroke="var(--outline)" stroke-width="4" />
        <path d="M68 203c12 11 31 11 42 0" fill="none" stroke="var(--outline)" stroke-width="4" />
        <path d="M147 165c9 12 14 28 14 44M136 181c11 10 21 10 27 0" fill="none" stroke="var(--outline)" stroke-width="4" />
      </template>

      <template v-else-if="id === 'visitor'">
        <path d="M56 217c3-42 22-61 54-61 33 0 52 19 55 61z" fill="#FFD25A" stroke="var(--outline)" stroke-width="5" />
        <path d="M95 160l15 24 15-24 9 3-20 34h-8l-20-34z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
        <circle cx="110" cy="84" r="35" fill="#895636" stroke="var(--outline)" stroke-width="5" />
        <path d="M71 85c-3-42 25-61 51-60 25 0 41 18 37 50-12-5-22-15-27-29-16 15-38 27-61 31z" fill="#1F4A3B" stroke="var(--outline)" stroke-width="5" />
        <path d="M83 52c15-19 42-18 55-1l9 9c-24 4-44 1-64-8z" fill="var(--lime)" stroke="var(--outline)" stroke-width="4" />
        <circle cx="67" cy="99" r="7" fill="var(--orange)" stroke="var(--outline)" stroke-width="3" />
        <circle cx="153" cy="99" r="7" fill="var(--orange)" stroke="var(--outline)" stroke-width="3" />
        <circle cx="97" cy="89" r="4" fill="var(--outline)" />
        <circle cx="124" cy="89" r="4" fill="var(--outline)" />
        <path d="M99 104c7 8 16 8 23 0" fill="none" stroke="var(--outline)" stroke-width="4" stroke-linecap="round" />
        <path d="M82 155c-17 9-22 28-21 47M138 155c17 9 22 28 21 47" fill="none" stroke="var(--outline)" stroke-width="4" />
        <g transform="translate(143 171)">
          <path d="M0 31V8" stroke="var(--deep-green)" stroke-width="4" />
          <circle cx="-14" cy="10" r="12" fill="var(--orange)" stroke="var(--outline)" stroke-width="3" />
          <circle cx="0" cy="-3" r="12" fill="var(--lilac)" stroke="var(--outline)" stroke-width="3" />
          <circle cx="14" cy="10" r="12" fill="var(--lime)" stroke="var(--outline)" stroke-width="3" />
          <path d="M-12 18l-4 11M12 18l4 11" stroke="var(--outline)" stroke-width="3" />
        </g>
      </template>

      <template v-else>
        <path d="M54 217c3-43 23-62 56-62 34 0 54 19 57 62z" fill="#3F8C7B" stroke="var(--outline)" stroke-width="5" />
        <path d="M86 158l24 29 24-29" fill="#3F8C7B" stroke="var(--outline)" stroke-width="4" />
        <circle cx="110" cy="83" r="36" fill="#69402A" stroke="var(--outline)" stroke-width="5" />
        <path d="M74 76c2-26 16-45 38-45 25 0 39 20 35 48-21-4-47-5-73-3z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="5" />
        <path d="M75 78c20-1 49 0 71 4l2-14c-22-6-50-7-77 0z" fill="#2B6B56" stroke="var(--outline)" stroke-width="4" />
        <path d="M73 91c22 9 52 9 73 0v-18c-21-9-51-9-73 2z" fill="#F3EFE3" stroke="var(--outline)" stroke-width="4" />
        <path d="M90 87c7 5 13 5 20 0s13-5 20 0" fill="none" stroke="var(--outline)" stroke-width="3" />
        <circle cx="96" cy="80" r="4" fill="var(--outline)" />
        <circle cx="124" cy="80" r="4" fill="var(--outline)" />
        <path d="M65 97c-12 1-12 22 4 25M155 97c12 1 12 22-4 25" fill="#69402A" stroke="var(--outline)" stroke-width="5" />
        <path d="M84 158c8 15 44 15 52 0" fill="none" stroke="var(--outline)" stroke-width="4" />
        <rect x="137" y="158" width="35" height="44" rx="4" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
        <path d="M145 171h19M145 180h19M145 189h12" stroke="var(--outline)" stroke-width="3" />
        <path d="M145 160v-7" stroke="var(--outline)" stroke-width="4" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.character-art {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.character-bob {
  transform-origin: 50% 100%;
  animation: character-bob 3.2s ease-in-out infinite;
}
@keyframes character-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
}
</style>
