import type { NotificationMessage } from './notification-message';

export interface NotificationChannelRequest {
  readonly type: string;
  readonly payload: NotificationMessage;
}

export interface NotificationRequest {
  readonly channels: readonly [NotificationChannelRequest, ...NotificationChannelRequest[]];
}
