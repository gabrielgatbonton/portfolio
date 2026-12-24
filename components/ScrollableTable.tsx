import type { ComponentProps } from "react";

/**
 * Renders every MDX table. A table too wide for the screen scrolls inside its
 * own region instead of widening the page; tabIndex lets keyboard users scroll it.
 * Below 680px the reading column is narrower than the 640px minimum, so it scrolls.
 */
export function ScrollableTable(props: ComponentProps<"table">) {
  return (
    <div>
      <div role="region" aria-label="Scrollable table" tabIndex={0} className="overflow-x-auto">
        <table {...props} className="min-w-[640px]" />
      </div>
      <p className="mt-2 text-center text-xs text-muted min-[680px]:hidden">
        Scroll sideways to see the full table
      </p>
    </div>
  );
}
