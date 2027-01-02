import "server-only";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { PHOTOS_DIR } from "@/constants/env";
import { ROUTES } from "@/constants/routes";

const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);

export const savePhoto = async (photo: File) => {
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (!bytes.subarray(0, 3).equals(JPEG_START)) return null;

  const name = `${randomUUID()}.jpg`;
  await writeFile(join(PHOTOS_DIR, name), bytes);
  return `${ROUTES.PHOTOS}/${name}`;
};

export const readPhoto = async (path: string | undefined) => {
  if (!path) return null;
  return readFile(join(PHOTOS_DIR, basename(path))).catch((error) => {
    console.warn(`Could not read ${path}`, error);
    return null;
  });
};
