// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-04-03",
  ssr: true,
  devtools: { enabled: true },
  modules: [
    "@nuxt/image",
    "@nuxtjs/tailwindcss",
    "@nuxtjs/seo",
    "@nuxtjs/i18n",
    "@nuxt/content",
    "@nuxtjs/color-mode",
    "@nuxt/eslint",
  ],
  colorMode: {
    // Write data-theme="dark|light" on <html> — matches themes.css selectors
    dataValue: "theme",
    // Default to system preference
    preference: "system",
    fallback: "light",
  },
  css: [
    "~/assets/css/reset.css",
    "~/assets/css/main.css",
    "~/assets/css/prose.css",
  ],
  i18n: {
    locales: [
      { code: "en", language: "en-US", file: "en-US.json" },
      { code: "fr", language: "fr-FR", file: "fr-FR.json" },
    ],
    baseUrl: "https://jeremie-zurfluh.ch",
    defaultLocale: "en",
    strategy: "prefix_and_default",
    langDir: "locales/",
  },
  content: {
    build: {
      markdown: {
        // Code blocks have a dark background in both color modes
        highlight: { theme: "github-dark" },
        toc: {
          searchDepth: 3,
          depth: 3,
        },
      },
    },
  },
  routeRules: {
    "/**": { prerender: true },
  },
  image: {
    provider: "ipx",
  },
  app: {
    head: {
      templateParams: {
        separator: "|",
        // other common separators: '·', '—', '•'
      },
    },
  },
  site: {
    url: "https://jeremie-zurfluh.ch",
    name: "Jérémie Zurflüh",
  },
  ogImage: {
    enabled: false,
  },
  sitemap: {
    enabled: false,
    credits: false,
  },
  robots: {
    enabled: true,
  },
  seo: {
    enabled: true,
  },
  schemaOrg: {
    enabled: true,
    identity: "Person",
  },
  aiReady: {
    enabled: false,
  },
  linkChecker: {
    enabled: true,
    failOnError: false,
    skipInspections: ["no-javascript"],
    report: {
      markdown: true,
    },
  },
});
