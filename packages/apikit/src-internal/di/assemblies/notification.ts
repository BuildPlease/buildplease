import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { NotificationControllerImpl } from '@src-internal/notification/notification-controller';

import type { NotificationController } from '@/notification';
import { Symbols } from '@/symbols';

export class NotificationAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container
      .bind<NotificationController>(Symbols.DI.Notification.Controller)
      .to(NotificationControllerImpl)
      .inSingletonScope();
  }
}
