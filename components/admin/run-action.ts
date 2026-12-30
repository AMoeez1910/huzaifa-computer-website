import { toast } from "sonner";
import type { ActionResult } from "@/app/admin/actions";

export const runAction = async (
  action: Promise<ActionResult>,
  successMessage: string,
) => {
  const result = await action.catch((error): ActionResult => {
    console.error(error);
    return {
      ok: false,
      message:
        "Could not reach the website. Check your internet, then check if the change was saved before you try again.",
    };
  });
  if (result.ok) toast.success(successMessage);
  else toast.error(result.message);
  return result.ok;
};
