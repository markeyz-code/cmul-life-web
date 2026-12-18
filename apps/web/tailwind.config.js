/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10130F',
        cream: '#FFFFFF',
        paper: '#FFFFFF',
        forest: '#0B3D2E',
        moss: '#145A3F',
        lime: '#B8F26B',
        orange: '#FF8B6A',
        sun: '#FFD166',
        sky: '#5DB5E5',
        plum: '#8D6AD6',
        danger: '#D7263D',
        mint: '#D9FBE7',
        sand: '#F4EEE2',
        night: '#0B1E28',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        brand: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        brut: '0 20px 50px rgba(0, 0, 0, .28)',
        'brut-sm': '0 8px 22px rgba(0, 0, 0, .22)',
        'brut-lg': '0 28px 70px rgba(0, 0, 0, .35)',
        'brut-lime': '0 16px 42px rgba(184, 242, 107, .22)',
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(circle, rgba(243,241,232,.22) 1px, transparent 1px)',
        'adire': 'repeating-linear-gradient(135deg, rgba(215,255,63,.14) 0 8px, transparent 8px 24px)',
        'halftone': 'radial-gradient(circle at 1px 1px, rgba(247,241,227,.28) 1px, transparent 0)',
      },
      animation: {
        marquee: 'marquee 22s linear infinite',
        'float-slow': 'float 7s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2s ease-out infinite',
        'slide-up': 'slideUp .25s ease-out both',
        shimmer: 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0) rotate(-1deg)' }, '50%': { transform: 'translateY(-8px) rotate(1deg)' } },
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.8' }, '100%': { transform: 'scale(1.6)', opacity: '0' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
    },
  },
  plugins: [],
};
