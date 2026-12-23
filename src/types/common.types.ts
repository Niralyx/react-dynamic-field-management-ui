export interface SelectOption {
  label: string;
  value: string;
}

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}
