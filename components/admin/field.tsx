import { useId } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Options = readonly (string | { value: string; label: string })[];

const toOption = (option: Options[number]) =>
  typeof option === "string" ? { value: option, label: option } : option;

interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const Section = ({ title, description, children }: SectionProps) => (
  <section className="rounded-xl border bg-card p-5 sm:p-6">
    <h2 className="text-lg">{title}</h2>
    {description && (
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    )}
    <div className="mt-5 space-y-5">{children}</div>
  </section>
);

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}

export const Field = ({ id, label, hint, children }: FieldProps) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
  </div>
);

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Options;
}

export const SelectField = ({
  id,
  label,
  value,
  onChange,
  options,
}: SelectFieldProps) => (
  <Field id={id} label={label}>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Choose one" />
      </SelectTrigger>
      <SelectContent>
        {options.map(toOption).map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </Field>
);

export const ChoiceField = ({
  label,
  options,
  ...group
}: { label: string; options: Options } & React.ComponentProps<
  typeof ToggleGroup
>) => {
  const id = useId();
  return (
    <div className="space-y-2">
      <p id={id} className="text-sm font-medium">
        {label}
      </p>
      <ToggleGroup aria-labelledby={id} {...group}>
        {options.map(toOption).map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

interface SwitchFieldProps {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const SwitchField = ({
  id,
  label,
  hint,
  checked,
  onChange,
}: SwitchFieldProps) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <Label htmlFor={id}>{label}</Label>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
    <Switch id={id} checked={checked} onCheckedChange={onChange} />
  </div>
);
