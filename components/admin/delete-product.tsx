"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/app/admin/actions";
import { runAction } from "@/components/admin/run-action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

interface DeleteProductProps {
  kind: CatalogKind;
  row: CatalogRow;
  listUrl: string;
}

export const DeleteProduct = ({ kind, row, listUrl }: DeleteProductProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, startDeleting] = useTransition();

  const confirm = () => {
    startDeleting(async () => {
      const isDeleted = await runAction(
        deleteProduct(kind, row.id),
        `Deleted ${row.name}`,
      );
      if (isDeleted) router.push(listUrl);
    });
  };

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
              onClick={confirm}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
