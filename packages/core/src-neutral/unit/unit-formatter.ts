import type { ByteUnit } from '@neutral/unit/unit';

export interface FormatBytesOptions {
  inputUnit?: ByteUnit;
  outputUnit?: ByteUnit | 'auto';
  decimals?: number;
}

export interface FormattedBytes {
  value: number;
  unit: ByteUnit;
  bytes: number;
}

export interface UnitFormatter {
  /**
   * Formats a byte size into a human-readable value and unit.
   *
   * @param size
   *   Size expressed in the given input unit (or bytes by default).
   *
   * @param [options]
   *   Optional formatting options.
   *
   * @param [options.inputUnit]
   *   Unit of the input size.
   *   @default ByteUnit.Byte
   *
   * @param [options.outputUnit]
   *   Target unit. When 'auto', picks the largest unit with value ≥ 1.
   *   @default 'auto'
   *
   * @param [options.decimals]
   *   Number of decimal places to keep in the formatted value.
   *   @default 1
   *
   * @returns
   *   Formatted value with unit and the original size in bytes.
   *
   * @example
   *   // { value: 1, unit: 'MiB', bytes: 1048576 }
   *   formatter.formatBytes(1048576);
   *
   * @example
   *   // { value: 512, unit: 'KiB', bytes: 524288 }
   *   formatter.formatBytes(512, {
   *     inputUnit: ByteUnit.Kibibyte,
   *     outputUnit: ByteUnit.Kibibyte,
   *     decimals: 2,
   *   });
   */
  formatBytes(size: number, options?: FormatBytesOptions): FormattedBytes;
}
