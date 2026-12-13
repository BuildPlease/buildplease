import { CoreAssembly, ScopeController } from '@buildplease/core';
import type {
  WebKitApplicationContext,
  WebKitApplicationOptions,
  WebKitRuntime,
} from '@neutral/application/webkit-application';
import { WebKitAssembly } from '@neutral/di/assembly';

export async function createWebKitRuntime(options: WebKitApplicationOptions): Promise<WebKitRuntime> {
  const scope = new ScopeController();
  const { hooks } = options;
  const assemblies = hooks?.assemblies?.() ?? [];
  const context: WebKitApplicationContext = { scope: scope };

  await scope.registerAssemblies([new CoreAssembly(), new WebKitAssembly(), ...assemblies]);
  await hooks?.prepare?.(context);

  let closing: Promise<void> | undefined;
  return {
    scope: scope,
    close() {
      closing ??= Promise.resolve().then(() => hooks?.close?.(context));
      return closing;
    },
  };
}
