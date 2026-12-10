import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { DTOValidationControllerImpl } from '@src-internal/validation/dto-validation-controller';

import { Symbols } from '@/symbols';
import type { DTOValidationController } from '@/validation';

export class ValidationAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<DTOValidationController>(Symbols.DI.Validation.DTOController).to(DTOValidationControllerImpl);
  }
}
