export interface Option {
  value: string;
  label: string;
}

export type Options = readonly (string | Option)[];
