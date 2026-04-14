export type NotificationType = 'success' | 'warning' | 'info' | 'error';

export interface PatientNotification {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly time: string;
  readonly read: boolean;
  readonly type: NotificationType;
  readonly reservationId?: string;
}
