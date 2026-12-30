import { ChoiceField } from "@/components/admin/fields";
import {
  PRINTER_CATEGORIES,
  PRINTER_FUNCTIONS,
  PRINTER_TYPES,
  PRINTER_USAGES,
} from "@/constants/catalog";
import { getFunctionLabel } from "@/utils/catalog";
import type { ProductFormValues } from "@/utils/product-form";

const FUNCTION_CHOICES = PRINTER_FUNCTIONS.map((value) => ({
  value,
  label: getFunctionLabel(value),
}));

interface PrinterFieldsProps {
  form: ProductFormValues;
  set: (change: Partial<ProductFormValues>) => void;
}

export const PrinterFields = ({ form, set }: PrinterFieldsProps) => (
  <>
    <ChoiceField
      label="Technology"
      type="single"
      options={PRINTER_CATEGORIES}
      value={form.technology}
      onValueChange={(technology: string) => technology && set({ technology })}
    />
    <ChoiceField
      label="Print color"
      type="single"
      options={PRINTER_TYPES}
      value={form.type}
      onValueChange={(type: string) => set({ type })}
    />
    <ChoiceField
      label="Functions"
      type="single"
      options={FUNCTION_CHOICES}
      value={form.function}
      onValueChange={(value: string) => set({ function: value })}
    />
    <ChoiceField
      label="Used for"
      type="multiple"
      options={PRINTER_USAGES}
      value={form.usage}
      onValueChange={(usage: string[]) => set({ usage })}
    />
    <ChoiceField
      label="Condition"
      type="single"
      options={["Used", "New"]}
      value={form.is_new ? "New" : "Used"}
      onValueChange={(condition: string) =>
        condition && set({ is_new: condition === "New" })
      }
    />
  </>
);
