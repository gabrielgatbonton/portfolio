import type { Status } from "@/lib/content-schema";

const LABELS: Record<Status, string> = {
  live: "Live",
  built: "Built",
  "in-testing": "In testing",
  "to-build": "To build",
};

export function StatusBadge({ status }: { status: Status }) {
  const live = status === "live";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-xs ${
        live ? "border-accent bg-accent-soft text-accent" : "border-border text-muted"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${live ? "bg-accent" : "bg-muted"}`}
      />
      {LABELS[status]}
    </span>
  );
}
