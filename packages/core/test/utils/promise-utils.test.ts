import { delay } from '@neutral/utils/promise-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('delay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [249, false],
    [250, true],
  ])('given a 250 ms delay, when %s ms pass, then resolved is %s', async (elapsedMs, expected) => {
    let resolved = false;
    void delay(250).then(() => {
      resolved = true;
    });

    await vi.advanceTimersByTimeAsync(elapsedMs);

    expect(resolved).toBe(expected);
  });
});
