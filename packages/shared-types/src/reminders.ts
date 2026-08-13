export interface ReminderSettingsResponse {
  defaultReminderDaysBefore: number;
  options: number[];
}

export interface SubscriptionReminderResponse {
  subscriptionId: string;
  daysBefore: number;
  enabled: boolean;
  channel: 'push';
}
