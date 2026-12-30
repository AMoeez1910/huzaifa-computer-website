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
  "Toner Cartridges",
  "Ink Cartridges",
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

export function readName(name: string) {
  const says = (word: string) => new RegExp(`\\b${word}\\b`, "i").test(name);
  return {
    brand: BRANDS.find(says) ?? "",
    technology: PRINTER_CATEGORIES.find(says) ?? "",
    type: says("Color") ? "Color" : "",
  };
}

const FUNCTION_LABELS: Record<string, string> = {
  Printer: "Print only",
  "Printer-Scanner": "Print and scan",
  Scan: "Scan only",
};

export function functionLabel(value: string | null) {
  return value && (FUNCTION_LABELS[value] ?? value);
}
