interface TestNuxtKitContext {
  readonly logger: {
    error(input: unknown): void;
  };
  readonly config: {
    readonly zodI18n?: {
      readonly keyPrefix: string;
      readonly dateFormat?: Intl.DateTimeFormatOptions;
    };
    readonly errors: {
      readonly genericErrorKey: string;
      readonly genericMessageFallback: string;
    };
  };
}

let context: TestNuxtKitContext | undefined;

export function useNuxtKit(): TestNuxtKitContext {
  if (!context) throw new Error('NuxtKit test context is not configured.');
  return context;
}

export function setNuxtKit(value: TestNuxtKitContext): void {
  context = value;
}

export function resetNuxtKit(): void {
  context = undefined;
}
