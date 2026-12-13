export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,
  modules: ['@nuxtjs/tailwindcss'],
  typescript: {
    strict: true,
  },
  devServer: {
    port: 3000,
  },
});
