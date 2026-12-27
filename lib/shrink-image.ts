const MAX_SIDE = 1600;
/** Photos narrower than this look soft on the product page. */
export const SMALL_PHOTO = 600;

/**
 * Redraws a photo as a JPEG of a sensible size before upload. Phone photos
 * become quick to load, and formats some apps cannot show stop being a problem.
 */
export async function shrinkImage(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} is not a photo this browser can open.`);
  });
  const longestSide = Math.max(bitmap.width, bitmap.height);
  const scale = Math.min(1, MAX_SIDE / longestSide);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency, and product photos sit on white.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.86),
  );
  if (!blob) throw new Error(`${file.name} could not be prepared.`);
  return { blob, isSmall: longestSide < SMALL_PHOTO };
}
