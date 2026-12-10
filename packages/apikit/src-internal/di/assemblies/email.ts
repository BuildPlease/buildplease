import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { EmailDeliveryControllerImpl } from '@src-internal/email/email-delivery-controller';
import { EmailNormalizationControllerImpl } from '@src-internal/email/email-normalization-controller';
import { EmailTemplateFormatterImpl } from '@src-internal/email/email-template-formatter';
import { EmailValidationControllerImpl } from '@src-internal/email/email-validation-controller';

import type {
  EmailDeliveryController,
  EmailNormalizationController,
  EmailTemplateFormatter,
  EmailValidationController,
} from '@/email';
import { Symbols } from '@/symbols';

export class EmailAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container
      .bind<EmailDeliveryController>(Symbols.DI.Email.DeliveryController)
      .to(EmailDeliveryControllerImpl)
      .inSingletonScope();
    container.bind<EmailTemplateFormatter>(Symbols.DI.Email.TemplateFormatter).to(EmailTemplateFormatterImpl);
    container
      .bind<EmailNormalizationController>(Symbols.DI.Email.NormalizationController)
      .to(EmailNormalizationControllerImpl);
    container.bind<EmailValidationController>(Symbols.DI.Email.ValidationController).to(EmailValidationControllerImpl);
  }
}
