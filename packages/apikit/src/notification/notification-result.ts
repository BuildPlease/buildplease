export type NotificationDeliveryStatus = 'sent' | 'failed';

export interface NotificationDeliveryResult {
  readonly channel: string;
  readonly status: NotificationDeliveryStatus;
}

export interface NotificationResult {
  readonly deliveries: readonly NotificationDeliveryResult[];
}
