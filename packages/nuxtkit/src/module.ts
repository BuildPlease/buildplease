import { defineNuxtModule } from '@nuxt/kit';

import { MODULE_CONFIG_KEY_NAME, MODULE_PACKAGE_NAME } from '#internal-shared';

import { prepareContext } from './context';
import { makeDefaultOptions } from './defaults';
import { prepareAutoImports, prepareI18n, prepareRuntime, prepareRuntimeConfig } from './prepare';
import type { NuxtKitOptions, NuxtKitPublicRuntimeConfig } from './types';

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: MODULE_PACKAGE_NAME,
    configKey: MODULE_CONFIG_KEY_NAME,
    compatibility: {
      nuxt: '>=4.6.0',
    },
  },
  defaults: (nuxt) => makeDefaultOptions(nuxt.options.dev),
  moduleDependencies: {
    '@nuxtjs/i18n': {
      overrides: {
        types: 'composition',
        bundle: {
          compositionOnly: true,
        },
      },
    },
  },
  async setup(options, nuxt) {
    const context = prepareContext(options);

    await prepareRuntimeConfig(context, nuxt);
    await prepareI18n(context, nuxt);
    await prepareRuntime(context, nuxt);
    await prepareAutoImports(context, nuxt);
  },
});

export interface ModuleOptions extends NuxtKitOptions {}

export interface ModulePublicRuntimeConfig {
  [MODULE_CONFIG_KEY_NAME]: NuxtKitPublicRuntimeConfig;
}

declare module '@nuxt/schema' {
  interface PublicRuntimeConfig extends ModulePublicRuntimeConfig {}
}
