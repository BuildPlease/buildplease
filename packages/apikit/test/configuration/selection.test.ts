import { APIKIT_ENVIRONMENT_VARIABLE, readSelectedEnvironmentName } from '@src-internal/configuration/selection';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('readSelectedEnvironmentName', () => {
  const sut = readSelectedEnvironmentName;

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('given a selected environment, when it is read, then its name comes back unchanged', () => {
    vi.stubEnv(APIKIT_ENVIRONMENT_VARIABLE, '-test');

    const name = sut();

    expect(name).toBe('-test');
  });

  it('given no selected environment, when it is read, then it fails', () => {
    vi.stubEnv(APIKIT_ENVIRONMENT_VARIABLE, undefined);

    expect(() => sut()).toThrow();
  });
});
