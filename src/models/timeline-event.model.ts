export type TimelineEventStatus = 'done' | 'current';

export interface TimelineEvent {
  label:  string;
  time:   string;
  status: TimelineEventStatus;
}