import type { MDXComponents } from "mdx/types";
import { DecisionTable } from "@/components/DecisionTable";
import { Diagram } from "@/components/Diagram";
import { Screenshot, ScreenshotPair } from "@/components/Screenshot";
import { ScrollableTable } from "@/components/ScrollableTable";

// Required by @next/mdx in the App Router. Typography comes from the
// `.prose-doc` wrapper; components listed here are usable in every MDX file.
const components: MDXComponents = {
  DecisionTable,
  Diagram,
  Screenshot,
  ScreenshotPair,
  table: ScrollableTable,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
