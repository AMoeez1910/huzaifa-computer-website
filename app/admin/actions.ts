"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATALOG_KINDS } from "@/constants/catalog";
import { ROUTES } from "@/constants/routes";
import {
  addProduct,
  changeProduct,
  removeProduct,
} from "@/repositories/products";
import { writeSetting } from "@/repositories/settings";
import {
  productPatchSchemas,
  productSchemas,
  type ProductPatch,
} from "@/schemas/product";
import { settingSchemas, type SettingKey } from "@/schemas/settings";
import { checkIsAdmin, signInAdmin, signOutAdmin } from "@/services/auth";
import { savePhoto } from "@/services/photos";

export type ActionResult = { ok: true } | { ok: false; message: string };

interface SignInResult {
  email: string;
  problem: string;
}

const kindSchema = z.enum(CATALOG_KINDS);
const idSchema = z.string().min(1);
const settingKeySchema = z.enum(["campaign", "store"]);

const runAsAdmin = async (
  change: () => Promise<boolean>,
): Promise<ActionResult> => {
  if (!(await checkIsAdmin())) {
    return { ok: false, message: "You are signed out. Sign in and try again." };
  }
  try {
    if (!(await change())) {
      return { ok: false, message: "This product no longer exists." };
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { ok: false, message: error.issues[0].message };
    }
    console.error(error);
    return {
      ok: false,
      message:
        "We could not confirm this was saved. Check it before you try again.",
    };
  }
  revalidatePath(ROUTES.HOME, "layout");
  return { ok: true };
};

export const saveProduct = async (
  kindInput: string,
  id: string | null,
  input: unknown,
) =>
  runAsAdmin(async () => {
    const kind = kindSchema.parse(kindInput);
    const values = productSchemas[kind].parse(input);
    return id === null
      ? addProduct(kind, values)
      : changeProduct(kind, idSchema.parse(id), values);
  });

export const updateProduct = async (
  kindInput: string,
  id: string,
  patch: ProductPatch,
) =>
  runAsAdmin(async () => {
    const kind = kindSchema.parse(kindInput);
    return changeProduct(
      kind,
      idSchema.parse(id),
      productPatchSchemas[kind].parse(patch),
    );
  });

export const deleteProduct = async (kindInput: string, id: string) =>
  runAsAdmin(async () =>
    removeProduct(kindSchema.parse(kindInput), idSchema.parse(id)),
  );

export const saveSetting = async (keyInput: SettingKey, input: unknown) =>
  runAsAdmin(async () => {
    const key = settingKeySchema.parse(keyInput);
    return writeSetting(key, settingSchemas[key].parse(input));
  });

export const uploadPhoto = async (form: FormData) => {
  const photo = form.get("photo");
  if (!(await checkIsAdmin()) || !(photo instanceof File)) return null;
  return savePhoto(photo);
};

export const signIn = async (_last: SignInResult | null, form: FormData) => {
  const email = String(form.get("email"));
  const problem = await signInAdmin(email, String(form.get("password")));
  if (problem) return { email, problem };
  redirect(ROUTES.ADMIN_PRODUCTS);
};

export const signOut = async () => {
  await signOutAdmin();
  redirect(ROUTES.ADMIN_LOGIN);
};
