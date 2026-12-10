import { delay } from '@buildplease/core';
import { injectable } from 'inversify';

import type { LoginDto } from '~/schema';
import { Routes } from '~/symbols';

const LOGIN_DELAY_MS = 2000;

export interface LoginState {
  email?: string;
  password?: string;
  error?: string | null;
  isLoading: boolean;
}

@injectable()
export class LoginViewModel extends ViewModel<LoginState> {
  private readonly localePath = useLocalePath();

  constructor() {
    super({
      email: undefined,
      password: undefined,
      error: null,
      isLoading: false,
    });
  }

  public async onSubmit(data: LoginDto): Promise<void> {
    if (this.state.isLoading) return;

    this.state.error = null;
    this.state.email = data.email;
    this.state.password = data.password;

    if (!this.state.email || !this.state.password) {
      this.state.error = 'Please provide both email and password.';
      return;
    }

    this.state.isLoading = true;

    try {
      await delay(LOGIN_DELAY_MS);
      await this.router.push(this.localePath(Routes.Dashboard.path));
    } finally {
      this.state.isLoading = false;
    }
  }

  public override async onBeforeMount(): Promise<void> {
    console.log('onBeforeMount invoked, async operation in progress');
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
