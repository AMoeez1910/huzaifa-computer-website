export const CARTRIDGE_CATEGORIES = ["Toner Cartridges", "Ink Cartridges"];

/** Words with both letters and digits, such as "85a", "ce285a" and "p1102w". */
function modelNumbers(text: string) {
  return (text.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []).filter(
    (word) => /\d/.test(word) && /[a-z]/.test(word),
  );
}

/**
 * Whether a cartridge fits a printer. A printer's description names the
 * cartridge it takes, as in "HP 85A (CE285A)", so one shared number is enough.
 */
export function cartridgeFits(
  cartridgeName: string,
  printer: { name: string; description: string },
) {
  const known = new Set(modelNumbers(`${printer.name} ${printer.description}`));
  return modelNumbers(cartridgeName).some((number) => known.has(number));
}
