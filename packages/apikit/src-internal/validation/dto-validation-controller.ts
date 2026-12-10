import type { Logger } from '@buildplease/core/node';
import { inject, injectable } from 'inversify';
import { type ZodType, z, ZodError } from 'zod';

import type { ConfigurationController } from '@/configuration';
import { ApiErrorFactory } from '@/error';
import { Symbols } from '@/symbols';
import type { DTOValidationController } from '@/validation';

const LOG_PREFIX = '[ApiKit:Validation]';

type ValidationIssueDetails = {
  issues: Array<{
    code: string;
    path: Array<string | number>;
    message: string;
  }>;
};

@injectable()
export class DTOValidationControllerImpl implements DTOValidationController {
  constructor(
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configuration: ConfigurationController,
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
  ) {}

  public validate<Output>(schema: ZodType<Output>, data: unknown): Output {
    try {
      return schema.parse(data);
    } catch (error) {
      this.handleError(error);
    }
  }

  public async validateAsync<Output>(schema: ZodType<Output>, data: unknown): Promise<Output> {
    try {
      return await schema.parseAsync(data);
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    if (error instanceof ZodError) {
      if (this.configuration.isDebug) {
        this.logger.debug(`${LOG_PREFIX} DTO validation failed`, {
          details: { tree: z.treeifyError(error) },
        });
      }

      const details = this.buildValidationDetails(error);

      throw ApiErrorFactory.make('Validation.INVALID_PROPERTIES', {
        details: details,
      });
    }

    throw error;
  }

  private buildValidationDetails(error: ZodError): ValidationIssueDetails {
    return {
      issues: error.issues.map((issue) => ({
        code: issue.code,
        path: issue.path.map((segment) => (typeof segment === 'number' ? segment : String(segment))),
        message: issue.message,
      })),
    };
  }
}
