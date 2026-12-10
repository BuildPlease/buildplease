import type { NotificationChannelRequest } from './notification-request';

/**
 * @description Delivers notifications over one channel.
 */
export interface NotificationChannelController {
  /**
   * @description Channel name that requests use as their `type`, such as `telegram`.
   */
  readonly channel: string;

  /**
   * @description Delivers one notification.
   * @param request - Notification for this channel.
   * @returns Resolves when the channel accepts the notification.
   */
  send(request: NotificationChannelRequest): Promise<void>;
}
