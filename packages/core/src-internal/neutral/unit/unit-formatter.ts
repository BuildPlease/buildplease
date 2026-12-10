import { ByteUnit } from '@neutral/unit/unit';
import type { FormatBytesOptions, FormattedBytes, UnitFormatter } from '@neutral/unit/unit-formatter';
import { injectable } from 'inversify';

const BYTES_PER_KIBIBYTE = 1024;
const DEFAULT_DECIMALS = 1;

const BYTES_PER_UNIT: Readonly<Record<ByteUnit, number>> = {
  [ByteUnit.Byte]: 1,
  [ByteUnit.Kibibyte]: BYTES_PER_KIBIBYTE,
  [ByteUnit.Mebibyte]: BYTES_PER_KIBIBYTE ** 2,
  [ByteUnit.Gibibyte]: BYTES_PER_KIBIBYTE ** 3,
  [ByteUnit.Tebibyte]: BYTES_PER_KIBIBYTE ** 4,
};

const AUTO_UNITS = [ByteUnit.Tebibyte, ByteUnit.Gibibyte, ByteUnit.Mebibyte, ByteUnit.Kibibyte] as const;

@injectable()
export class UnitFormatterImpl implements UnitFormatter {
  formatBytes(size: number, options?: FormatBytesOptions): FormattedBytes {
    const { inputUnit = ByteUnit.Byte, outputUnit = 'auto', decimals = DEFAULT_DECIMALS } = options ?? {};
    const bytes = size * BYTES_PER_UNIT[inputUnit];
    const unit = outputUnit === 'auto' ? pickUnit(bytes) : outputUnit;

    return {
      value: round(bytes / BYTES_PER_UNIT[unit], decimals),
      unit: unit,
      bytes: bytes,
    };
  }
}

function pickUnit(bytes: number): ByteUnit {
  return AUTO_UNITS.find((unit) => bytes >= BYTES_PER_UNIT[unit]) ?? ByteUnit.Byte;
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}
