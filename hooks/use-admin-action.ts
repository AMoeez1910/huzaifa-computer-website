import { useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/app/admin/actions";

const NO_CONNECTION: ActionResult = {
  ok: false,
  message:
    "Could not reach the website. Check your internet, then check if the change was saved before you try again.",
};

interface RunOptions {
  successMessage: string;
  onSuccess?: () => void;
}

export const useAdminAction = () => {
  const [isRunning, startTransition] = useTransition();

  const run = (
    action: () => Promise<ActionResult>,
    { successMessage, onSuccess }: RunOptions,
  ) =>
    startTransition(async () => {
      const result = await action().catch((error) => {
        console.error(error);
        return NO_CONNECTION;
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(successMessage);
      onSuccess?.();
    });

  return { isRunning, run };
};
