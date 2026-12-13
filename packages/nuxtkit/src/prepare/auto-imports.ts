import { addImports } from '@nuxt/kit';
import type { Nuxt } from '@nuxt/schema';

import type { NuxtKitContext } from '../context';

export async function prepareAutoImports(context: NuxtKitContext, _nuxt: Nuxt): Promise<void> {
  const resolver = context.resolver;

  addImports([
    {
      name: 'LanguageInterceptor',
      from: resolver.resolve('./runtime/networking/language-interceptor'),
    },
    {
      name: 'SSRRequestCookiesInterceptor',
      from: resolver.resolve('./runtime/networking/ssr-request-cookies-interceptor'),
    },
    {
      name: 'isSSR',
      from: resolver.resolve('./runtime/environment'),
    },
    {
      name: 'isCSR',
      from: resolver.resolve('./runtime/environment'),
    },
    {
      name: 'isDev',
      from: resolver.resolve('./runtime/environment'),
    },
    {
      name: 'isHydrating',
      from: resolver.resolve('./runtime/environment'),
    },
    {
      name: 'Controller',
      from: resolver.resolve('./runtime/controller/controller'),
      type: true,
    },
    {
      name: 'ControllerImpl',
      from: resolver.resolve('./runtime/controller/controller'),
    },
    {
      name: 'ViewModel',
      from: resolver.resolve('./runtime/view-model/view-model'),
    },
    {
      name: 'useBindViewModel',
      from: resolver.resolve('./runtime/view-model/use-bind-view-model'),
    },
    {
      name: 'useInstance',
      from: resolver.resolve('./runtime/scope/use-instance'),
    },
    {
      name: 'useScopeController',
      from: resolver.resolve('./runtime/scope/use-scope-controller'),
    },
    {
      name: 'ErrorHandlerOptions',
      from: resolver.resolve('./runtime/error/use-error-handler'),
      type: true,
    },
    {
      name: 'useErrorHandler',
      from: resolver.resolve('./runtime/error/use-error-handler'),
    },
    {
      name: 'UseCurrentLocaleOptions',
      from: resolver.resolve('./runtime/i18n/use-current-locale'),
      type: true,
    },
    {
      name: 'useCurrentLocale',
      from: resolver.resolve('./runtime/i18n/use-current-locale'),
    },
  ]);
}
