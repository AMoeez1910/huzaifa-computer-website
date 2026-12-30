import { useId } from "react";
import { OptionSelect } from "@/components/shared/option-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Options } from "@/types/option";
import { toOption } from "@/utils/option";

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

const Field = ({ id, label, hint, children }: FieldProps) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
  </div>
);

interface TextFieldProps extends Omit<
  React.ComponentProps<typeof Input>,
  "id" | "onChange"
> {
  id: string;
  label: string;
  hint?: string;
  onChange?: (value: string) => void;
}

export const TextField = ({
  id,
  label,
  hint,
  onChange,
  ...input
}: TextFieldProps) => (
  <Field id={id} label={label} hint={hint}>
    <Input
      id={id}
      onChange={(event) => onChange?.(event.target.value)}
      {...input}
    />
  </Field>
);

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Options;
}

export const SelectField = ({ id, label, ...select }: SelectFieldProps) => (
  <Field id={id} label={label}>
    <OptionSelect id={id} className="w-full" {...select} />
  </Field>
);

type ChoiceFieldProps = React.ComponentProps<typeof ToggleGroup> & {
  label: string;
  options: Options;
};

export const ChoiceField = ({ label, options, ...group }: ChoiceFieldProps) => {
  const id = useId();
  return (
    <div className="space-y-2">
      <p id={id} className="text-sm font-medium">
        {label}
      </p>
      <ToggleGroup aria-labelledby={id} {...group}>
        {options.map(toOption).map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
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
