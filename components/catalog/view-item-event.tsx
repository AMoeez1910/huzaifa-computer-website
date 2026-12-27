"use client";

import { useEffect } from "react";
import { itemParams, track } from "@/lib/analytics";
import type { CatalogItem } from "@/types/catalog";

export function ViewItemEvent({ item }: { item: CatalogItem }) {
  useEffect(() => {
    track("view_item", itemParams(item));
    // Only a different product counts as a new view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);
  return null;
}
