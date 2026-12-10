import { CoreAssembly, ScopeController } from '@buildplease/core';
import type { WebKitApplicationOptions, WebKitRuntime } from '@neutral/application/webkit-application';
import { WebKitAssembly } from '@neutral/di/assembly';

export async function createWebKitRuntime(options: WebKitApplicationOptions): Promise<WebKitRuntime> {
  const scope = new ScopeController();
  const assemblies = options.assemblies ?? [];

  await scope.registerAssemblies([new CoreAssembly(), new WebKitAssembly(), ...assemblies]);

  return { scope: scope };
}
