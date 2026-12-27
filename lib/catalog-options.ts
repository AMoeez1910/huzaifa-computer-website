export const PRINTER_CATEGORIES = ["Inkjet", "LaserJet", "Scanner"] as const;
export const PRINTER_FUNCTIONS = [
  "Printer",
  "Printer-Scanner",
  "All-in-One",
  "Scan",
] as const;
export const PRINTER_TYPES = ["Color", "Black and White"] as const;
export const PRINTER_USAGES = ["Home", "Business", "Enterprise"] as const;
export const ACCESSORY_CATEGORIES = [
  "Ink Cartridges",
  "Toner Cartridges",
  "Paper",
] as const;
export const BRANDS = [
  "HP",
  "Canon",
  "Epson",
  "Pantum",
  "Samsung",
  "Ricoh",
] as const;

const FUNCTION_LABELS: Record<string, string> = {
  Printer: "Print only",
  "Printer-Scanner": "Print and scan",
  Scan: "Scan only",
};

/** Plain wording for a stored function value. */
export function functionLabel(value: string | null) {
  return value && (FUNCTION_LABELS[value] ?? value);
}
