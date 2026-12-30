"use client";

import { useEffect } from "react";
import type { CatalogItem } from "@/types/catalog";
import { getItemParams, track } from "@/utils/analytics";

interface ViewItemEventProps {
  item: CatalogItem;
}

export const ViewItemEvent = ({ item }: ViewItemEventProps) => {
  useEffect(() => {
    track("view_item", getItemParams(item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);
  return null;
};
