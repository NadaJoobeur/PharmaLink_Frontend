export interface BadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

export interface FilterOption<TValue extends string> {
  readonly value: TValue;
  readonly label: string;
}

export interface SelectableFilterOption<TValue extends string> extends FilterOption<TValue> {
  readonly count: number;
}
