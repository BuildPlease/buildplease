import { UnitFormatterImpl } from '@internal/neutral/unit/unit-formatter';
import { ByteUnit } from '@neutral/unit/unit';
import { describe, expect, it } from 'vitest';

describe('UnitFormatter', () => {
  const formatter = new UnitFormatterImpl();

  it('formats bytes using automatic units', () => {
    expect(formatter.formatBytes(1_048_576)).toEqual({
      value: 1,
      unit: 'MiB',
      bytes: 1_048_576,
    });
    expect(formatter.formatBytes(1_536).unit).toBe(ByteUnit.Kibibyte);
    expect(formatter.formatBytes(1_023).unit).toBe(ByteUnit.Byte);
  });

  it('formats using explicit input and output units', () => {
    expect(
      formatter.formatBytes(512, {
        inputUnit: ByteUnit.Kibibyte,
        outputUnit: ByteUnit.Kibibyte,
        decimals: 2,
      }),
    ).toEqual({
      value: 512,
      unit: ByteUnit.Kibibyte,
      bytes: 524_288,
    });
  });
});
