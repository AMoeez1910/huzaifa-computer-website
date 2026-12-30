import { toast } from "sonner";
import type { ActionResult } from "@/app/admin/actions";

/**
 * Tells the admin how an action went, and returns whether it worked.
 *
 * Without the catch, a lost connection would replace the form and everything
 * typed in it with the error page. The change may have been saved before the
 * connection dropped, so that message does not say it was not.
 */
export async function runAction(
  action: Promise<ActionResult>,
  successMessage: string,
) {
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
}
