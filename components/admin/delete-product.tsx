"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import { makeAdminProductsRoute } from "@/utils/routes";

interface DeleteProductProps {
  kind: CatalogKind;
  row: CatalogRow;
}

export const DeleteProduct = ({ kind, row }: DeleteProductProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { isRunning, run } = useAdminAction();

  const handleDelete = () =>
    run(() => deleteProduct(kind, row.id), {
      successMessage: `Deleted ${row.name}`,
      onSuccess: () => router.push(makeAdminProductsRoute(kind)),
    });

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="hover:text-destructive"
        onClick={() => setIsOpen(true)}
      >
        <Trash2 aria-hidden />
        Delete
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {row.name}?</DialogTitle>
            <DialogDescription>
              This cannot be undone. To take it off the website for now, turn
              off “On website” in the product list instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isRunning}
            >
              {isRunning ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
