import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { DATA_DIR } from "@/constants/env";

const adminsSchema = z.array(z.object({ email: z.string(), hash: z.string() }));

export const readAdmins = async () => {
  const file = await readFile(join(DATA_DIR, "admins.json"), "utf8");
  return adminsSchema.parse(JSON.parse(file));
};
