import type { Option, Options } from "@/types/option";

export const toOption = (option: Options[number]): Option =>
  typeof option === "string" ? { value: option, label: option } : option;
