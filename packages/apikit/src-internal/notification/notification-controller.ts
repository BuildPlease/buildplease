import type { Logger } from '@buildplease/core/node';
import { inject, injectable, multiInject, optional } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import type {
  NotificationChannelController,
  NotificationChannelRequest,
  NotificationConfig,
  NotificationController,
  NotificationDeliveryResult,
  NotificationRequest,
  NotificationResult,
  NotificationSendOptions,
} from '@/notification';
import { Symbols } from '@/symbols';

import { TelegramNotificationChannelController } from './channels/telegram-notification-channel-controller';
import { NOTIFICATION_LOG_PREFIX } from './notification-log';

@injectable()
export class NotificationControllerImpl implements NotificationController {
  private readonly channelControllers: ReadonlyMap<string, NotificationChannelController>;

  public constructor(
    @inject(Symbols.DI.Configuration.Controller)
    configuration: ConfigurationController,
    @multiInject(Symbols.DI.Notification.ChannelController)
    @optional()
    channelControllers: readonly NotificationChannelController[] | undefined,
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
  ) {
    this.channelControllers = makeChannelControllerMap([
      ...makeBuiltInChannelControllers(configuration.notification),
      ...(channelControllers ?? []),
    ]);
  }

  public async send(request: NotificationRequest, options: NotificationSendOptions = {}): Promise<NotificationResult> {
    const throwOnFailure = options.throwOnFailure === true;
    const deliveries: NotificationDeliveryResult[] = [];

    for (const channel of request.channels) {
      deliveries.push(await this.deliver(channel, throwOnFailure));
    }

    return {
      deliveries: deliveries,
    };
  }

  private async deliver(
    request: NotificationChannelRequest,
    throwOnFailure: boolean,
  ): Promise<NotificationDeliveryResult> {
    try {
      await this.getChannelController(request.type).send(request);

      return {
        channel: request.type,
        status: 'sent',
      };
    } catch (error) {
      this.logger.error(`${NOTIFICATION_LOG_PREFIX} Delivery failed.`, {
        error: error,
        details: {
          channel: request.type,
        },
      });

      if (throwOnFailure) throw error;

      return {
        channel: request.type,
        status: 'failed',
      };
    }
  }

  private getChannelController(channel: string): NotificationChannelController {
    const controller = this.channelControllers.get(channel);

    if (!controller) throw new Error(`${NOTIFICATION_LOG_PREFIX} Channel "${channel}" is unavailable.`);

    return controller;
  }
}

function makeBuiltInChannelControllers(configuration: NotificationConfig): readonly NotificationChannelController[] {
  if (!configuration.enabled || !configuration.channels.telegram) return [];

  return [new TelegramNotificationChannelController(configuration.channels.telegram)];
}

function makeChannelControllerMap(
  controllers: readonly NotificationChannelController[],
): ReadonlyMap<string, NotificationChannelController> {
  const map = new Map<string, NotificationChannelController>();

  for (const controller of controllers) {
    if (map.has(controller.channel)) {
      throw new Error(`${NOTIFICATION_LOG_PREFIX} Channel "${controller.channel}" is registered more than once.`);
    }

    map.set(controller.channel, controller);
  }

  return map;
}
