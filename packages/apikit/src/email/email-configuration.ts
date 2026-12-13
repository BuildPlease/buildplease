import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';

export const EmailConfiguration = defineConfiguration('apikit.email', {
  enabled: field.boolean().default(false),
  templatesPath: field.nonBlankString().default('./src/templates'),
  globals: field.custom<Record<string, unknown>>().default({}),

  smtp: {
    host: field.nonBlankString().optional(),
    port: field.number().optional(),
    secure: field.boolean().optional(),
    user: field.nonBlankString().optional(),
    password: field.nonBlankString().optional(),
  },
});

export type EmailConfig = InferConfiguration<typeof EmailConfiguration>;
