import type { PrinterToMatch } from "@/types/catalog";

const getModelNumbers = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []).filter(
    (word) => /\d/.test(word) && /[a-z]/.test(word),
  );

export const checkIsCartridgeForPrinter = (
  cartridgeName: string,
  printer: PrinterToMatch,
) => {
  const known = new Set(
    getModelNumbers(`${printer.name} ${printer.description}`),
  );
  return getModelNumbers(cartridgeName).some((number) => known.has(number));
};
