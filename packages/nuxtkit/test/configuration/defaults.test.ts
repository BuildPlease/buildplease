import { describe, expect, it } from 'vitest';

import { makeDefaultOptions } from '@/src/defaults';

describe('makeDefaultOptions', () => {
  it('turns debug on only under nuxt dev', () => {
    expect(makeDefaultOptions(true).debug).toBe(true);
    expect(makeDefaultOptions(false).debug).toBe(false);
  });
});
