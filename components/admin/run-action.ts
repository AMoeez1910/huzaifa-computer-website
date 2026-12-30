import { toast } from "sonner";
import type { ActionResult } from "@/app/admin/actions";

/**
 * Waits for a change, shows what went wrong if it failed, and returns whether
 * it was saved. Without the catch, a lost connection would replace the form and
 * everything typed in it with the error page. The change may have been saved
 * before the connection dropped, so that message does not say it was not.
 */
export async function runAction(action: Promise<ActionResult>) {
  try {
    const result = await action;
    if (!result.ok) toast.error(result.message);
    return result.ok;
  } catch (error) {
    console.error(error);
    toast.error(
      "Could not reach the website. Check your internet, then check the product list before you try again.",
    );
    return false;
  }
}
