import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Options } from "@/types/option";
import { toOption } from "@/utils/option";

interface OptionSelectProps extends Pick<
  React.ComponentProps<typeof SelectTrigger>,
  "id" | "className" | "aria-label"
> {
  value: string;
  onChange: (value: string) => void;
  options: Options;
}

export const OptionSelect = ({
  value,
  onChange,
  options,
  ...trigger
}: OptionSelectProps) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger {...trigger}>
      <SelectValue placeholder="Choose one" />
    </SelectTrigger>
    <SelectContent>
      {options.map(toOption).map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
