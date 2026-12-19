export default defineNuxtConfig({
  telemetry: false,
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'CMUL Life',
      meta: [
        { name: 'description', content: 'A gamified navigation demo for the College of Medicine, University of Lagos and LUTH in Idi-Araba. Unofficial educational sample.' },
        { name: 'theme-color', content: '#0E1F1A' },
        { name: 'color-scheme', content: 'light' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap',
        },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230E1F1A'/%3E%3Cpath d='M32 8l5.6 17.6L55 31.2l-17.4 5.6L32 54.4l-5.6-17.6L9 31.2l17.4-5.6z' fill='%23C6F24E' stroke='%230A1A15' stroke-width='3'/%3E%3Ccircle cx='32' cy='31' r='5' fill='%230E1F1A'/%3E%3C/svg%3E",
        },
      ],
    },
  },
  runtimeConfig: {
    apiUrl: process.env.NUXT_API_URL || 'https://cmul-life-api.up.railway.app',
    surveyIngestKey: process.env.NUXT_SURVEY_INGEST_KEY || '',
    public: {
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'https://cmul-life-web.up.railway.app',
      surveyOpen: process.env.NUXT_PUBLIC_SURVEY_OPEN === 'true',
    },
  },
  nitro: {
    compressPublicAssets: true,
  },
});
