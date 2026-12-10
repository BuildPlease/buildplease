import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { PhoneNumberNormalizationControllerImpl } from '@src-internal/phone-number/phone-number-normalization-controller';
import { PhoneNumberValidationControllerImpl } from '@src-internal/phone-number/phone-number-validation-controller';

import type { PhoneNumberNormalizationController, PhoneNumberValidationController } from '@/phone-number';
import { Symbols } from '@/symbols';

export class PhoneNumberAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container
      .bind<PhoneNumberNormalizationController>(Symbols.DI.PhoneNumber.NormalizationController)
      .to(PhoneNumberNormalizationControllerImpl);
    container
      .bind<PhoneNumberValidationController>(Symbols.DI.PhoneNumber.ValidationController)
      .to(PhoneNumberValidationControllerImpl);
  }
}
