import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { ConfigurationAssembly } from '@src-internal/di/assemblies/configuration';
import { CryptographyAssembly } from '@src-internal/di/assemblies/cryptography';
import { EmailAssembly } from '@src-internal/di/assemblies/email';
import { FileAssembly } from '@src-internal/di/assemblies/file';
import { I18nAssembly } from '@src-internal/di/assemblies/i18n';
import { LoggerAssembly } from '@src-internal/di/assemblies/logger';
import { MultipartAssembly } from '@src-internal/di/assemblies/multipart';
import { NotificationAssembly } from '@src-internal/di/assemblies/notification';
import { OpenAPIAssembly } from '@src-internal/di/assemblies/openapi';
import { PhoneNumberAssembly } from '@src-internal/di/assemblies/phone-number';
import { RandomValueAssembly } from '@src-internal/di/assemblies/random-value';
import { RequestAssembly } from '@src-internal/di/assemblies/request';
import { ServerAssembly } from '@src-internal/di/assemblies/server';
import { ValidationAssembly } from '@src-internal/di/assemblies/validation';

export class ApiKitAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    new ConfigurationAssembly().assemble(container);
    new CryptographyAssembly().assemble(container);
    new EmailAssembly().assemble(container);
    new FileAssembly().assemble(container);
    new I18nAssembly().assemble(container);
    new LoggerAssembly().assemble(container);
    new MultipartAssembly().assemble(container);
    new NotificationAssembly().assemble(container);
    new OpenAPIAssembly().assemble(container);
    new PhoneNumberAssembly().assemble(container);
    new RandomValueAssembly().assemble(container);
    new RequestAssembly().assemble(container);
    new ServerAssembly().assemble(container);
    new ValidationAssembly().assemble(container);
  }
}
