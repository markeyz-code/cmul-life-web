import { cn } from '../../lib/cn';

/**
 * Original landing illustration: the Idi-Araba skyline and hospital hill at dusk.
 * The dotted route uses a CSS dash animation; the pause control can stop it.
 */
export function HeroScene({ paused }: { paused: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 940"
      preserveAspectRatio="xMidYMax slice"
      className={cn('landing-hero-scene pointer-events-none absolute inset-0 h-full w-full', paused && 'landing-paused')}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="landing-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#091827" />
          <stop offset="0.38" stopColor="#10333B" />
          <stop offset="0.56" stopColor="#315C56" />
          <stop offset="0.7" stopColor="#1C4C40" />
          <stop offset="1" stopColor="#0A211B" />
        </linearGradient>
        <radialGradient id="landing-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#EFA85C" stopOpacity="0.72" />
          <stop offset="0.45" stopColor="#CA854B" stopOpacity="0.3" />
          <stop offset="1" stopColor="#CA854B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="landing-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C2A22" stopOpacity="0" />
          <stop offset="1" stopColor="#061510" stopOpacity="0.86" />
        </linearGradient>
      </defs>

      <rect width="1440" height="940" fill="url(#landing-sky)" />
      <ellipse cx="720" cy="560" rx="660" ry="185" fill="url(#landing-glow)" />

      <g fill="#F7F1DF" opacity="0.55">
        <circle cx="148" cy="118" r="1.4" />
        <circle cx="318" cy="205" r="1.1" />
        <circle cx="498" cy="110" r="1.2" />
        <circle cx="754" cy="150" r="1.3" />
        <circle cx="982" cy="112" r="1.2" />
        <circle cx="1220" cy="196" r="1.1" />
        <circle cx="1328" cy="125" r="1.3" />
        <circle cx="1040" cy="262" r="1" />
      </g>

      <polygon
        points="0,663 125,480 235,592 388,398 552,621 716,490 878,612 1050,430 1200,604 1440,456 1440,940 0,940"
        fill="#1B4545"
        opacity="0.58"
      />
      <polygon
        points="0,710 136,600 250,662 402,534 560,700 706,602 858,700 1010,628 1170,702 1312,604 1440,682 1440,940 0,940"
        fill="#1C5448"
      />

      {/* low sun haze and far tree line */}
      <path
        d="M0 704C170 668 310 722 462 694C630 662 760 704 912 680C1102 650 1240 696 1440 660L1440 760L0 760Z"
        fill="#154238"
      />

      {/* hospital hill */}
      <path
        d="M0 772C170 707 318 782 490 747C675 709 795 766 990 733C1175 702 1308 749 1440 717L1440 940L0 940Z"
        fill="#123C31"
      />
      <path
        d="M0 842C205 789 398 845 607 813C814 782 1024 843 1440 794L1440 940L0 940Z"
        fill="#0A2820"
      />

      {/* hospital cluster */}
      <g stroke="#061611" strokeWidth="2">
        <rect x="884" y="691" width="55" height="123" fill="#10362C" />
        <rect x="938" y="604" width="88" height="210" fill="#0B2D26" />
        <rect x="1024" y="660" width="72" height="154" fill="#0D332A" />
        <rect x="1096" y="617" width="52" height="197" fill="#0A2A23" />
        <rect x="832" y="735" width="53" height="79" fill="#0B2A23" />
      </g>
      <g fill="#F0D77B" opacity="0.9">
        <rect x="899" y="731" width="7" height="8" />
        <rect x="899" y="761" width="7" height="8" />
        <rect x="965" y="666" width="9" height="10" />
        <rect x="1000" y="666" width="9" height="10" />
        <rect x="965" y="702" width="9" height="10" />
        <rect x="1000" y="702" width="9" height="10" />
        <rect x="965" y="738" width="9" height="10" />
        <rect x="1042" y="688" width="9" height="10" />
        <rect x="1066" y="688" width="9" height="10" />
        <rect x="1042" y="724" width="9" height="10" />
        <rect x="1066" y="724" width="9" height="10" />
        <rect x="1112" y="662" width="7" height="8" />
        <rect x="1126" y="662" width="7" height="8" />
        <rect x="1112" y="704" width="7" height="8" />
        <rect x="1126" y="704" width="7" height="8" />
        <rect x="846" y="758" width="6" height="7" />
      </g>
      {/* the hospital cross */}
      <g fill="#D7FF3F">
        <rect x="968" y="632" width="30" height="8" rx="1" />
        <rect x="979" y="621" width="8" height="30" rx="1" />
      </g>

      {/* landing route */}
      <path
        className="landing-route"
        d="M695 945C688 866 764 838 864 812C968 785 1004 734 1005 677"
        fill="none"
        stroke="#F6E9C8"
        strokeWidth="7"
        strokeDasharray="0.1 17"
        strokeLinecap="round"
      />
      <circle cx="1005" cy="677" r="19" fill="#071711" />
      <circle cx="1005" cy="677" r="11" fill="#FF6B4A" />
      <circle cx="1005" cy="677" r="4" fill="#071711" />

      {/* a few foreground trees */}
      <g fill="#061B15">
        <circle cx="80" cy="860" r="25" />
        <circle cx="121" cy="844" r="18" />
        <circle cx="1350" cy="855" r="30" />
        <circle cx="1302" cy="874" r="20" />
      </g>
      <rect y="750" width="1440" height="190" fill="url(#landing-floor)" />
    </svg>
  );
}
