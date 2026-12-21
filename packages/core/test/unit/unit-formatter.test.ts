import { UnitFormatterImpl } from '@internal/neutral/unit/unit-formatter';
import { ByteUnit } from '@neutral/unit/unit';
import { beforeEach, describe, expect, it } from 'vitest';

describe('UnitFormatter', () => {
  let sut: UnitFormatterImpl;

  beforeEach(() => {
    sut = new UnitFormatterImpl();
  });

  it.each([
    [1_048_576, { value: 1, unit: ByteUnit.Mebibyte, bytes: 1_048_576 }],
    [1_536, { value: 1.5, unit: ByteUnit.Kibibyte, bytes: 1_536 }],
    [1_023, { value: 1_023, unit: ByteUnit.Byte, bytes: 1_023 }],
  ])('when %s bytes are formatted, then it picks the largest whole unit', (bytes, expected) => {
    const result = sut.formatBytes(bytes);

    expect(result).toEqual(expected);
  });

  it('given explicit input and output units, when bytes are formatted, then it converts between them', () => {
    const options = { inputUnit: ByteUnit.Kibibyte, outputUnit: ByteUnit.Kibibyte, decimals: 2 };

    const result = sut.formatBytes(512, options);

    expect(result).toEqual({ value: 512, unit: ByteUnit.Kibibyte, bytes: 524_288 });
  });
});
