export interface StatCard {
  label: string;
  value: number | string;
  subLabel: string;
  icon: 'clock' | 'alert' | 'daily';
  clickable: boolean;
  route?: string;
  details?: ReadonlyArray<{
    label: string;
    value: number;
    tone?: 'neutral' | 'warning' | 'success';
    route?: string;
    linkLabel?: string;
  }>;
}
