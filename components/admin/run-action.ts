import type { ActionResult } from "@/app/admin/actions";

/**
 * Turns a lost connection into a message. Without this the error page would
 * replace the form and everything typed in it. The change may have been saved
 * before the connection dropped, so the message does not say it was not.
 */
export async function runAction(
  action: Promise<ActionResult>,
): Promise<ActionResult> {
  try {
    return await action;
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message:
        "Could not reach the website. Check your internet, then check the product list before you try again.",
    };
  }
}
