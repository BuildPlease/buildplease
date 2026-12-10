import { defineSymbols, Symbols as ParentSymbols } from '@buildplease/core';
import { FrameworkIdentity } from '@buildplease/identity';

const prefix = `${FrameworkIdentity.name}.ApiKit.DI`;
const loggerKey = `${FrameworkIdentity.name}.Core.DI.Logging.Logger`;

export const Symbols = defineSymbols({
  DI: {
    Configuration: {
      Controller: Symbol.for(`${prefix}.Configuration.Controller`),
    },
    Converter: {
      Multipart: Symbol.for(`${prefix}.Converter.Multipart`),
    },
    Cryptography: {
      Controller: Symbol.for(`${prefix}.Cryptography.Controller`),
    },
    Email: {
      DeliveryController: Symbol.for(`${prefix}.Email.DeliveryController`),
      NormalizationController: Symbol.for(`${prefix}.Email.NormalizationController`),
      TemplateFormatter: Symbol.for(`${prefix}.Email.TemplateFormatter`),
      ValidationController: Symbol.for(`${prefix}.Email.ValidationController`),
    },
    Generator: {
      RandomValue: Symbol.for(`${prefix}.Generator.RandomValue`),
    },
    I18n: {
      Controller: Symbol.for(`${prefix}.I18n.Controller`),
    },
    Logging: {
      Logger: Symbol.for(loggerKey),
    },
    Notification: {
      ChannelController: Symbol.for(`${prefix}.Notification.ChannelController`),
      Controller: Symbol.for(`${prefix}.Notification.Controller`),
    },
    OpenAPI: {
      SchemaController: Symbol.for(`${prefix}.OpenAPI.SchemaController`),
    },
    PhoneNumber: {
      NormalizationController: Symbol.for(`${prefix}.PhoneNumber.NormalizationController`),
      ValidationController: Symbol.for(`${prefix}.PhoneNumber.ValidationController`),
    },
    Repository: {
      TemporaryFile: Symbol.for(`${prefix}.Repository.TemporaryFile`),
    },
    Server: {
      Controller: Symbol.for(`${prefix}.Server.Controller`),
      RequestController: Symbol.for(`${prefix}.Server.RequestController`),
      ResponseController: Symbol.for(`${prefix}.Server.ResponseController`),
    },
    Validation: {
      DTOController: Symbol.for(`${prefix}.Validation.DTOController`),
    },
  },
}).extend(ParentSymbols);
