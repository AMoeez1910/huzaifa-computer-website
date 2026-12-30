export const CARTRIDGE_CATEGORIES = ["Toner Cartridges", "Ink Cartridges"];

const modelNumbers = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []).filter(
    (word) => /\d/.test(word) && /[a-z]/.test(word),
  );

export const cartridgeFits = (
  cartridgeName: string,
  printer: { name: string; description: string },
) => {
  const known = new Set(modelNumbers(`${printer.name} ${printer.description}`));
  return modelNumbers(cartridgeName).some((number) => known.has(number));
};
