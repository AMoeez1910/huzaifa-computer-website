const MAX_SIDE = 1600;
export const SMALL_PHOTO = 600;

export const shrinkImage = async (file: File) => {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} is not a photo this browser can open.`);
  });
  const longestSide = Math.max(bitmap.width, bitmap.height);
  const scale = Math.min(1, MAX_SIDE / longestSide);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.86),
  );
  if (!blob) throw new Error(`${file.name} could not be prepared.`);
  return { blob, isSmall: longestSide < SMALL_PHOTO };
};
