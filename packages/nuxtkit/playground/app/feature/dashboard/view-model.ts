import { CanceledError } from '@buildplease/core';
import { inject, injectable } from 'inversify';

import type { UnauthorizedOperation } from '~/networking/operation/unauthorized';
import { Symbols } from '~/symbols';

export interface DashboardState {
  isLoading: boolean;
}

@injectable()
export class DashboardViewModel extends ViewModel<DashboardState> {
  constructor(
    @inject(Symbols.DI.Playground.Operation.Unauthorized)
    private readonly unauthorizedOperation: UnauthorizedOperation,
  ) {
    super({
      isLoading: false,
    });
  }

  public async executeUnauthorized(): Promise<void> {
    if (this.state.isLoading) return;

    this.state.isLoading = true;

    try {
      await this.unauthorizedOperation.execute();
    } catch (error) {
      if (!(error instanceof CanceledError)) throw error;
    } finally {
      this.state.isLoading = false;
    }
  }
}
