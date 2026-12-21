import { makeLoggerFixture } from '@src-testing/logger';
import { describe, expect, it } from 'vitest';

describe('makeLoggerFixture', () => {
  it('when a logger fixture is made, then it is disabled', () => {
    const result = makeLoggerFixture();

    expect(result.instance.isLevelEnabled('info')).toBe(false);
  });
});
