"use client";

import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";

/** Outlined buttons with a gap between them, that wrap on small screens. */
function ToggleGroup(
  props: React.ComponentProps<typeof ToggleGroupPrimitive.Root>,
) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant="outline"
      data-size="lg"
      data-spacing={2}
      className="flex w-fit flex-wrap items-center gap-2 rounded-md"
      {...props}
    />
  );
}

function ToggleGroupItem(
  props: React.ComponentProps<typeof ToggleGroupPrimitive.Item>,
) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant="outline"
      data-size="lg"
      data-spacing={2}
      className="inline-flex h-10 w-auto min-w-0 shrink-0 items-center justify-center rounded-md border border-input bg-transparent px-3 text-sm font-medium whitespace-nowrap shadow-xs outline-none transition-[color,box-shadow] hover:bg-accent hover:text-accent-foreground focus:z-10 focus-visible:z-10 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
