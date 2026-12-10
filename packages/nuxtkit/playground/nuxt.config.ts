import { DEFAULT_LOCALE_CODE, LOCALES } from './app/i18n';

export default defineNuxtConfig({
  ssr: false,

  typescript: {
    appTsConfig: {
      compilerOptions: {
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
      },
    },
  },

  vite: {
    oxc: {
      decorator: {
        legacy: true,
        emitDecoratorMetadata: true,
      },
    },
  },

  devServer: {
    port: 3333,
    host: 'localhost',
  },

  devtools: { enabled: true },
  compatibilityDate: '2025-09-01',
  modules: ['@nuxt/ui', '@buildplease/nuxtkit'],
  css: ['~/assets/styles/main.css'],

  icon: {
    clientBundle: {
      scan: true,
    },
  },

  i18n: {
    restructureDir: 'app',
    types: 'composition',
    defaultLocale: DEFAULT_LOCALE_CODE,
    defaultDirection: 'ltr',
    strategy: 'prefix_except_default',
    langDir: 'l10n',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'nuxtkit_playground_i18n_redirected',
      redirectOn: 'root',
      fallbackLocale: DEFAULT_LOCALE_CODE,
    },
    locales: LOCALES,
  },
});
