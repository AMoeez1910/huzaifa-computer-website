export const CARTRIDGE_CATEGORIES = ["Toner Cartridges", "Ink Cartridges"];

function modelNumbers(text: string) {
  return (text.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []).filter(
    (word) => /\d/.test(word) && /[a-z]/.test(word),
  );
}

export function cartridgeFits(
  cartridgeName: string,
  printer: { name: string; description: string },
) {
  const known = new Set(modelNumbers(`${printer.name} ${printer.description}`));
  return modelNumbers(cartridgeName).some((number) => known.has(number));
}
