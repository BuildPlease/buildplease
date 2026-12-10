import type { Build, Environment } from '@buildplease/core';

declare global {
  var apikit: {
    build: Build;
    environment: Environment;
    configurations: ReadonlyMap<string, unknown>;
  };
}

export {};
