<script setup lang="ts">
const birds = [
  { x: 760, y: 140, delay: '-2s', duration: '25s' },
  { x: 600, y: 210, delay: '-12s', duration: '31s' },
  { x: 900, y: 90, delay: '-19s', duration: '28s' },
];

const pedestrians = [
  { x: 100, y: 677, dir: 'walk-right', delay: '-2s', top: '#C6F24E', bottom: '#FF6B3D' },
  { x: 360, y: 681, dir: 'walk-left', delay: '-9s', top: '#C9B6FF', bottom: '#F3EFE3' },
  { x: 610, y: 677, dir: 'walk-right', delay: '-14s', top: '#FFD25A', bottom: '#1F4A3B' },
  { x: 780, y: 681, dir: 'walk-left', delay: '-5s', top: '#FF6B3D', bottom: '#0E1F1A' },
  { x: 930, y: 676, dir: 'walk-right', delay: '-20s', top: '#F3EFE3', bottom: '#C9B6FF' },
  { x: 1080, y: 681, dir: 'walk-left', delay: '-16s', top: '#C6F24E', bottom: '#FF6B3D' },
];

const litWindows = [
  { x: 878, y: 398, delay: '0s' },
  { x: 916, y: 466, delay: '1.4s' },
  { x: 906, y: 565, delay: '2.6s' },
  { x: 1026, y: 454, delay: '0.8s' },
  { x: 1062, y: 530, delay: '3.1s' },
  { x: 1122, y: 390, delay: '1.9s' },
  { x: 1142, y: 620, delay: '4.2s' },
  { x: 106, y: 510, delay: '2.2s' },
  { x: 410, y: 510, delay: '3.4s' },
];

const pickups = [
  { x: 160, y: 250, delay: '0s' },
  { x: 510, y: 150, delay: '1.2s' },
  { x: 840, y: 320, delay: '2.1s' },
  { x: 1090, y: 230, delay: '0.5s' },
  { x: 320, y: 570, delay: '1.7s' },
];
</script>

<template>
  <svg
    class="hero-art"
    viewBox="0 0 1200 880"
    preserveAspectRatio="xMidYMax slice"
    role="img"
    aria-label="Illustrated sunny CMUL and LUTH campus with the stone gate, the LUTH statue group, teaching hospital buildings, palms, pedestrians, a yellow danfo bus and an ambulance."
  >
    <defs>
      <pattern id="tower-tiles" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="#E9DCC4" />
        <rect width="11" height="11" fill="#1F4A3B" opacity="0.78" />
        <rect x="11" y="11" width="11" height="11" fill="#C6F24E" opacity="0.62" />
      </pattern>
      <linearGradient id="building-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.4" />
        <stop offset="1" stop-color="#1F4A3B" stop-opacity="0.18" />
      </linearGradient>
    </defs>

    <g class="hero-sky-layer">

      <g class="sun ambient">
        <g class="sun-rays">
          <g v-for="ray in 12" :key="ray" :transform="`rotate(${ray * 30} 1005 150)`">
            <path d="M1005 52 L1005 22" stroke="#FFD25A" stroke-width="9" stroke-linecap="round" />
          </g>
        </g>
        <circle cx="1005" cy="150" r="82" fill="#FFD25A" stroke="var(--outline)" stroke-width="5" />
        <circle cx="1005" cy="150" r="67" fill="#FFE79A" />
      </g>

      <g transform="translate(0 95)"><g class="cloud cloud-one ambient" aria-hidden="true">
        <path d="M120 170c0-28 23-49 51-49 8-28 30-45 59-45 37 0 67 24 73 59 30-4 52 17 52 44 0 25-18 41-45 41H152c-21 0-32-22-32-50Z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
      </g></g>
      <g transform="translate(0 95)"><g class="cloud cloud-two ambient" aria-hidden="true">
        <path d="M770 130c3-22 20-39 43-39 10-23 29-36 52-36 31 0 55 20 59 49 22-4 42 12 42 35 0 21-15 35-38 35H788c-14 0-20-20-18-44Z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
      </g></g>
      <g class="cloud cloud-three ambient" aria-hidden="true">
        <path d="M1040 285c0-17 14-31 31-31 6-19 24-31 43-31 28 0 48 18 53 45 21 0 36 14 36 32 0 19-15 32-34 32h-98c-17 0-31-15-31-47Z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
      </g>

      <!-- floating lime pickups -->
      <g v-for="(pickup, pickupIndex) in pickups" :key="`pickup-${pickupIndex}`" :transform="`translate(${pickup.x} ${pickup.y})`">
        <g class="pickup ambient" :style="{ animationDelay: pickup.delay }">
          <path d="M-17 -5h10v-10h14v10h10v14h-10v10h-14v-10h-10z" fill="var(--lime)" stroke="var(--outline)" stroke-width="4" stroke-linejoin="round" />
          <circle cx="0" cy="1" r="3" fill="var(--paper)" opacity="0.35" />
        </g>
      </g>

      <g v-for="bird in birds" :key="bird.x" :transform="`translate(${bird.x} ${bird.y})`">
        <g class="bird ambient" :style="{ animationDelay: bird.delay, animationDuration: bird.duration }">
          <path d="M-17 0c8 0 12-6 17-10 5 4 9 10 17 10-9 1-14 3-17 7-3-4-8-6-17-7Z" fill="none" stroke="var(--outline)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      </g>
    </g>

      <g class="hero-skyline-layer">
        <path d="M0 485 L130 425 L260 470 L370 420 L500 470 L620 416 L750 472 L880 425 L1010 475 L1130 414 L1200 450 L1200 700 L0 700Z" fill="#5BAE9C" opacity="0.35" />
        <path d="M0 523 L190 478 L350 520 L500 483 L670 524 L830 478 L1000 520 L1200 480 L1200 700 L0 700Z" fill="#3E8E7D" opacity="0.38" />
      </g>
    <g class="hero-buildings-layer">
      <!-- tower with green and tan tiles -->
      <g>
        <rect x="1082" y="335" width="116" height="338" fill="url(#tower-tiles)" stroke="var(--outline)" stroke-width="4" />
        <rect x="1082" y="335" width="116" height="34" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
        <rect x="1097" y="349" width="14" height="18" fill="var(--yellow)" stroke="var(--outline)" stroke-width="2" />
        <rect x="1163" y="349" width="14" height="18" fill="var(--yellow)" stroke="var(--outline)" stroke-width="2" />
        <path d="M1118 305h44v30h-44z" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
        <path d="M1140 305v-38" stroke="var(--outline)" stroke-width="4" />
        <g transform="translate(1140 267)"><g class="flag ambient">
          <path d="M0 0h44l-9 12 9 12H0z" fill="var(--lime)" stroke="var(--outline)" stroke-width="3" />
        </g></g>
      </g>

      <!-- white block with blue stripes -->
      <g>
        <rect x="998" y="404" width="132" height="270" fill="#F8F8EE" stroke="var(--outline)" stroke-width="4" />
        <g fill="#4AA9D0">
          <rect x="1008" y="416" width="13" height="245" />
          <rect x="1040" y="416" width="13" height="245" />
          <rect x="1072" y="416" width="13" height="245" />
          <rect x="1104" y="416" width="13" height="245" />
        </g>
        <g fill="#FFFDF7" stroke="var(--outline)" stroke-width="2.5">
          <rect x="1010" y="464" width="18" height="24" />
          <rect x="1044" y="464" width="18" height="24" />
          <rect x="1078" y="464" width="18" height="24" />
          <rect x="1106" y="464" width="18" height="24" />
          <rect x="1010" y="535" width="18" height="24" />
          <rect x="1044" y="535" width="18" height="24" />
          <rect x="1078" y="535" width="18" height="24" />
          <rect x="1106" y="535" width="18" height="24" />
          <rect x="1010" y="605" width="18" height="24" />
          <rect x="1044" y="605" width="18" height="24" />
          <rect x="1078" y="605" width="18" height="24" />
        </g>
      </g>

      <!-- cream block with balconies -->
      <g>
        <rect x="850" y="350" width="162" height="324" fill="#F1E2C6" stroke="var(--outline)" stroke-width="4" />
        <rect x="850" y="350" width="162" height="34" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
        <g fill="#9BC9D8" stroke="var(--outline)" stroke-width="2.5">
          <rect x="872" y="402" width="23" height="28" />
          <rect x="921" y="402" width="23" height="28" />
          <rect x="970" y="402" width="23" height="28" />
          <rect x="872" y="480" width="23" height="28" />
          <rect x="921" y="480" width="23" height="28" />
          <rect x="970" y="480" width="23" height="28" />
          <rect x="872" y="558" width="23" height="28" />
          <rect x="921" y="558" width="23" height="28" />
          <rect x="970" y="558" width="23" height="28" />
        </g>
        <g fill="#F1E2C6" stroke="var(--outline)" stroke-width="3">
          <rect x="857" y="438" width="148" height="12" />
          <rect x="857" y="516" width="148" height="12" />
          <rect x="857" y="594" width="148" height="12" />
        </g>
        <g stroke="var(--outline)" stroke-width="3">
          <path d="M870 450v24M990 450v24M870 528v24M990 528v24" />
        </g>
        <g transform="translate(856 294)"><g class="flag ambient">
          <path d="M0 0v56" stroke="var(--outline)" stroke-width="4" />
          <path d="M2 3h48l-10 13 10 13H2z" fill="var(--paper)" stroke="var(--outline)" stroke-width="3" />
        </g></g>
        <!-- a light comes on -->
        <rect v-for="window in litWindows.slice(0, 5)" :key="`c-${window.x}-${window.y}`" class="ambient window-light" :x="window.x" :y="window.y" width="23" height="28" :style="{ animationDelay: window.delay }" />
      </g>

      <!-- CMUL gate -->
      <g class="gate">
        <g class="gate-pillar">
          <rect x="68" y="390" width="58" height="278" fill="#D5C9AF" stroke="var(--outline)" stroke-width="4" />
          <rect x="60" y="376" width="74" height="26" fill="#BCAF91" stroke="var(--outline)" stroke-width="4" />
          <rect x="56" y="652" width="82" height="24" fill="#BCAF91" stroke="var(--outline)" stroke-width="4" />
          <circle cx="97" cy="505" r="22" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="97" cy="505" r="11" fill="var(--lime)" stroke="var(--outline)" stroke-width="2.5" />
        </g>
        <g class="gate-pillar">
          <rect x="358" y="390" width="58" height="278" fill="#D5C9AF" stroke="var(--outline)" stroke-width="4" />
          <rect x="350" y="376" width="74" height="26" fill="#BCAF91" stroke="var(--outline)" stroke-width="4" />
          <rect x="346" y="652" width="82" height="24" fill="#BCAF91" stroke="var(--outline)" stroke-width="4" />
          <circle cx="387" cy="505" r="22" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="387" cy="505" r="11" fill="var(--lime)" stroke="var(--outline)" stroke-width="2.5" />
        </g>
        <g>
          <rect x="126" y="416" width="242" height="68" rx="4" fill="var(--paper)" stroke="var(--outline)" stroke-width="4" />
          <text x="247" y="444" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" fill="var(--ink)">College of Medicine,</text>
          <text x="247" y="463" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" fill="var(--ink)">University of Lagos</text>
        </g>
        <!-- small guard house -->
        <g transform="translate(476 528)">
          <rect x="0" y="30" width="106" height="106" fill="#F0E1C4" stroke="var(--outline)" stroke-width="4" />
          <path d="M-10 30 L53 -8 L116 30Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" stroke-linejoin="round" />
          <rect x="18" y="55" width="28" height="30" fill="#BCE6F1" stroke="var(--outline)" stroke-width="3" />
          <rect x="62" y="55" width="26" height="72" fill="var(--paper)" stroke="var(--outline)" stroke-width="3" />
          <rect x="66" y="105" width="18" height="16" fill="var(--lime)" stroke="var(--outline)" stroke-width="2" />
          <text x="53" y="122" text-anchor="middle" font-family="Space Mono, monospace" font-size="6" font-weight="700" fill="var(--ink)">GUARD</text>
        </g>
        <g transform="translate(80 300)"><g class="flag ambient">
          <path d="M0 0v76" stroke="var(--outline)" stroke-width="4" />
          <path d="M2 3h50l-11 14 11 14H2z" fill="var(--lime)" stroke="var(--outline)" stroke-width="3" />
        </g></g>
      </g>

      <!-- LUTH statue group -->
      <g class="statue">
        <rect x="624" y="612" width="244" height="70" fill="#C9C5B7" stroke="var(--outline)" stroke-width="4" />
        <rect x="644" y="592" width="204" height="25" fill="#E0DCCF" stroke="var(--outline)" stroke-width="4" />
        <g class="statue-figures ambient">
          <!-- nurse -->
          <circle cx="677" cy="531" r="18" fill="#6A3F2B" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M660 548c6-8 28-8 34 0l8 44h-50z" fill="#F8F8EE" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M667 552c5 7 15 7 20 0l4 9h-28z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="3" />
          <path d="M659 592v20M695 592v20" stroke="var(--outline)" stroke-width="3.5" />
          <circle cx="677" cy="524" r="20" fill="none" stroke="var(--outline)" stroke-width="2.5" />
          <circle cx="677" cy="524" r="10" fill="#F8F8EE" stroke="var(--outline)" stroke-width="2.5" />
          <!-- doctor -->
          <circle cx="738" cy="524" r="19" fill="#513021" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M718 543c7-9 33-9 40 0l10 50h-60z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M738 551v40M728 560c8 9 14 9 20 0" fill="none" stroke="var(--outline)" stroke-width="2" />
          <path d="M717 594h42v19h-42z" fill="#4A8C83" stroke="var(--outline)" stroke-width="3" />
          <!-- patient -->
          <circle cx="803" cy="532" r="19" fill="#7B4A31" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M779 552c8-11 34-11 43 0l18 41h-73z" fill="#D98C4C" stroke="var(--outline)" stroke-width="3.5" />
          <path d="M780 561c15 7 29 7 44 0M782 573c17 8 33 8 48 0" fill="none" stroke="#9E4D2A" stroke-width="4" />
          <path d="M790 594v18M821 594v18" stroke="var(--outline)" stroke-width="3.5" />
        </g>
        <g transform="translate(704 636)">
          <rect x="0" y="0" width="116" height="42" rx="5" fill="#DDF4E8" stroke="var(--outline)" stroke-width="4" />
          <path d="M19 7l10 4 10-4 10 4v14c-10 12-20 12-30 0V11z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="2.5" />
          <text x="74" y="27" text-anchor="middle" font-family="Space Mono, monospace" font-size="15" font-weight="700" fill="var(--outline)">LUTH</text>
        </g>
      </g>

      <!-- palms -->
      <g transform="translate(32 520)"><g class="palm palm-left ambient">
        <path d="M38 185C44 132 48 82 36 22" fill="none" stroke="var(--outline)" stroke-width="15" stroke-linecap="round" />
        <path d="M38 185C44 132 48 82 36 22" fill="none" stroke="#8A5A32" stroke-width="8" stroke-linecap="round" />
        <g class="palm-fronds">
          <path d="M36 22C-8 6-30 26-35 52C-2 41 16 40 36 22Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
          <path d="M36 22C8-25 30-51 60-58C50-20 50 2 36 22Z" fill="#2C6A4F" stroke="var(--outline)" stroke-width="4" />
          <path d="M36 22C74-18 109-7 124 17C84 17 61 25 36 22Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
          <path d="M36 22C82 39 97 68 84 88C62 60 48 45 36 22Z" fill="#2C6A4F" stroke="var(--outline)" stroke-width="4" />
          <path d="M36 22C45 60 31 85 8 98C11 64 17 41 36 22Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
        </g>
      </g></g>
      <g transform="translate(1124 486)"><g class="palm palm-right ambient">
        <path d="M30 185C23 130 21 82 30 20" fill="none" stroke="var(--outline)" stroke-width="15" stroke-linecap="round" />
        <path d="M30 185C23 130 21 82 30 20" fill="none" stroke="#8A5A32" stroke-width="8" stroke-linecap="round" />
        <g class="palm-fronds">
          <path d="M30 20C-10 12-31 34-32 57C-1 38 15 36 30 20Z" fill="#2C6A4F" stroke="var(--outline)" stroke-width="4" />
          <path d="M30 20C2-28 27-48 50-55C46-18 43 2 30 20Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
          <path d="M30 20C71-10 104 10 112 40C77 25 54 27 30 20Z" fill="#2C6A4F" stroke="var(--outline)" stroke-width="4" />
          <path d="M30 20C72 43 84 76 70 95C52 61 42 43 30 20Z" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="4" />
          <path d="M30 20C32 62 15 87-6 97C-1 60 8 37 30 20Z" fill="#2C6A4F" stroke="var(--outline)" stroke-width="4" />
        </g>
      </g></g>
    </g>

    <g class="hero-foreground-layer">
      <rect x="0" y="669" width="1200" height="35" fill="#D9CCA9" stroke="var(--outline)" stroke-width="4" />
      <rect x="0" y="704" width="1200" height="98" fill="#3C3D37" stroke="var(--outline)" stroke-width="4" />
      <g stroke="#F3EFE3" stroke-width="4" stroke-dasharray="24 18">
        <path d="M0 754h1200" />
      </g>
      <path d="M0 802H1200V880H0Z" fill="#5E9B4D" stroke="var(--outline)" stroke-width="4" />
      <g fill="#3F7B3B" stroke="var(--outline)" stroke-width="3">
        <path d="M28 858c18-28 45-25 58 0zM1090 864c22-35 52-28 65 0zM1020 862c15-24 39-22 51 0z" />
      </g>

      <g v-for="pedestrian in pedestrians" :key="`${pedestrian.x}-${pedestrian.y}`" :transform="`translate(${pedestrian.x} ${pedestrian.y})`">
        <g class="pedestrian ambient" :class="pedestrian.dir" :style="{ animationDelay: pedestrian.delay }">
          <circle cx="0" cy="-24" r="7" fill="#6B412C" stroke="var(--outline)" stroke-width="2.5" />
          <path d="M-8-16h16l3 18h-22z" :fill="pedestrian.top" stroke="var(--outline)" stroke-width="2.5" />
          <path d="M-6 2v12M6 2v12" stroke="var(--outline)" stroke-width="3" />
          <rect x="-10" y="-2" width="20" height="8" :fill="pedestrian.bottom" stroke="var(--outline)" stroke-width="2.5" />
        </g>
      </g>

      <g transform="translate(770 724)">
        <g class="bus ambient">
          <rect x="0" y="10" width="218" height="72" rx="16" fill="#FFD25A" stroke="var(--outline)" stroke-width="4" />
          <rect x="14" y="20" width="188" height="28" rx="7" fill="#9ADDEE" stroke="var(--outline)" stroke-width="3" />
          <path d="M74 20v28M132 20v28" stroke="var(--outline)" stroke-width="3" />
          <rect x="4" y="58" width="210" height="12" fill="var(--outline)" />
          <path d="M22 58v-10M188 58v-10" stroke="var(--paper)" stroke-width="5" />
          <circle cx="44" cy="82" r="15" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="176" cy="82" r="15" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="44" cy="82" r="5" fill="#C9C5B7" />
          <circle cx="176" cy="82" r="5" fill="#C9C5B7" />
          <text x="108" y="53" text-anchor="middle" font-family="Space Mono, monospace" font-size="11" font-weight="700" fill="var(--outline)">DANFO</text>
        </g>
      </g>

      <g transform="translate(250 730)">
        <g class="ambulance ambient">
          <rect x="0" y="12" width="170" height="64" rx="12" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
          <path d="M105 12h50l20 28v36h-70z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="4" />
          <rect x="10" y="28" width="77" height="22" fill="#9ADDEE" stroke="var(--outline)" stroke-width="3" />
          <path d="M120 22h27l12 17h-39z" fill="#9ADDEE" stroke="var(--outline)" stroke-width="3" />
          <rect x="0" y="50" width="170" height="9" fill="#FF6B3D" />
          <path d="M0 68h170" stroke="var(--deep-green)" stroke-width="6" />
          <circle cx="36" cy="78" r="14" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="136" cy="78" r="14" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" />
          <circle cx="36" cy="78" r="5" fill="#C9C5B7" />
          <circle cx="136" cy="78" r="5" fill="#C9C5B7" />
          <g class="ambulance-light ambient">
            <rect x="74" y="5" width="22" height="14" rx="5" fill="#FF6B3D" stroke="var(--outline)" stroke-width="3" />
            <path d="M85 1v-8" stroke="var(--outline)" stroke-width="3" />
          </g>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.hero-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.hero-art text {
  pointer-events: none;
}
.ambient {
  transform-box: fill-box;
}
.palm {
  transform-origin: 50% 100%;
  animation: palm-sway 5.4s ease-in-out infinite alternate;
}
.palm-right {
  animation-delay: -1.8s;
}
.palm-fronds {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: frond-sway 3.4s ease-in-out infinite alternate;
}
.statue-figures {
  transform-origin: 50% 100%;
  animation: statue-breathe 5s ease-in-out infinite;
}
.flag {
  transform-box: fill-box;
  transform-origin: 0% 50%;
  animation: flag-wave 1.9s ease-in-out infinite alternate;
}
.sun-rays {
  transform-box: view-box;
  transform-origin: 1005px 150px;
  animation: ray-turn 48s linear infinite;
}
.cloud {
  animation: cloud-drift 16s ease-in-out infinite alternate;
}
.cloud-two {
  animation-duration: 22s;
  animation-delay: -4s;
}
.cloud-three {
  animation-duration: 19s;
  animation-delay: -7s;
}
.pickup {
  animation: pickup-bob 3.8s ease-in-out infinite alternate;
}
.bird {
  animation: bird-fly 26s linear infinite;
}
.pedestrian {
  animation: pedestrian-walk 21s linear infinite;
}
.pedestrian.walk-left {
  animation-name: pedestrian-walk-left;
}
.bus {
  animation: bus-drive 40s linear infinite;
  animation-delay: -17s;
}
.ambulance {
  animation: ambulance-drive 34s linear infinite;
  animation-delay: -8s;
}
.ambulance-light {
  animation: ambulance-flash 0.75s steps(2, end) infinite;
}
.window-light {
  fill: #FFD25A;
  opacity: 0;
  animation: window-glow 5.2s steps(2, end) infinite;
}
@keyframes palm-sway {
  from { transform: rotate(-1.2deg); }
  to { transform: rotate(1.6deg); }
}
@keyframes frond-sway {
  from { transform: rotate(-2.2deg); }
  to { transform: rotate(2.6deg); }
}
@keyframes statue-breathe {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(1.026); }
}
@keyframes flag-wave {
  from { transform: skewY(-3deg); }
  to { transform: skewY(4deg); }
}
@keyframes ray-turn {
  to { transform: rotate(360deg); }
}
@keyframes cloud-drift {
  from { transform: translateX(-16px); }
  to { transform: translateX(22px); }
}
@keyframes pickup-bob {
  from { transform: translateY(0); }
  to { transform: translateY(-12px); }
}
@keyframes bird-fly {
  from { transform: translateX(-120px) translateY(20px); }
  to { transform: translateX(1050px) translateY(-20px); }
}
@keyframes pedestrian-walk {
  from { transform: translateX(-180px); }
  to { transform: translateX(820px); }
}
@keyframes pedestrian-walk-left {
  from { transform: translateX(820px); }
  to { transform: translateX(-180px); }
}
@keyframes bus-drive {
  from { transform: translateX(-840px); }
  to { transform: translateX(840px); }
}
@keyframes ambulance-drive {
  from { transform: translateX(920px); }
  to { transform: translateX(-980px); }
}
@keyframes ambulance-flash {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}
@keyframes window-glow {
  0%, 100% { opacity: 0; }
  22%, 72% { opacity: 1; }
}
</style>
