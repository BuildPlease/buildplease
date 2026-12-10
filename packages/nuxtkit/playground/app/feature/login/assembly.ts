import type { Assembly, AssemblyContainer } from '@buildplease/core';

import { LoginViewModel } from '~/feature/login/view-model';
import { Symbols } from '~/symbols';

export class LoginAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<LoginViewModel>(Symbols.DI.Playground.Feature.Login.ViewModel).to(LoginViewModel);
  }
}
