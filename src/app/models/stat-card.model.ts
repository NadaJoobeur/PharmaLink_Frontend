export interface StatCard {
  label:      string;
  value:      number;
  subLabel:   string;
  accentColor: string;
  iconBg:     string;
  iconColor:  string;
  icon:       'clock' | 'check' | 'x-circle' | 'alert';
  clickable:  boolean;
  route?:     string;
}

