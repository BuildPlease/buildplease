import { addPlugin } from '@nuxt/kit';
import type { Nuxt } from '@nuxt/schema';

import type { NuxtKitContext } from '../context';

const RUNTIME_ALIAS = '#nuxtkit';

export async function prepareRuntime(context: NuxtKitContext, nuxt: Nuxt): Promise<void> {
  const { resolver } = context;
  const runtimeDirectory = resolver.resolve('./runtime');

  addPlugin({ src: resolver.resolve('./runtime/zod/zod-i18n-plugin'), mode: 'client' });

  nuxt.options.alias[RUNTIME_ALIAS] = runtimeDirectory;
  nuxt.options.build.transpile.push(runtimeDirectory);
}
