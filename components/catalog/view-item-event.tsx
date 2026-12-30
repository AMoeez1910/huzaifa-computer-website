"use client";

import { useEffect } from "react";
import { itemParams, track } from "@/lib/analytics";
import type { CatalogItem } from "@/types/catalog";

interface ViewItemEventProps {
  item: CatalogItem;
}

export const ViewItemEvent = ({ item }: ViewItemEventProps) => {
  useEffect(() => {
    track("view_item", itemParams(item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);
  return null;
};
