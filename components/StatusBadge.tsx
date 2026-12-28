import type { Status } from "@/lib/content-schema";

/** Status colors are theme tokens in globals.css. The word is always shown, so color is never the only cue. */
const STATUS: Record<Status, { label: string; badge: string; dot: string }> = {
  live: {
    label: "Live",
    badge: "border-status-live bg-status-live-soft text-status-live",
    dot: "bg-status-live",
  },
  built: {
    label: "Built",
    badge: "border-status-built bg-status-built-soft text-status-built",
    dot: "bg-status-built",
  },
  "in-testing": {
    label: "In testing",
    badge: "border-status-testing bg-status-testing-soft text-status-testing",
    dot: "bg-status-testing",
  },
  "to-build": { label: "To build", badge: "border-border text-muted", dot: "bg-muted" },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, badge, dot } = STATUS[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-xs ${badge}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

const KEY: [Status, string][] = [
  ["live", "in use today."],
  ["in-testing", "being tried out, not in production."],
  ["built", "finished, not deployed yet."],
];

/** One-line key to the status badges, for pages that list many of them. */
export function StatusKey() {
  return (
    <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
      {KEY.map(([status, meaning]) => (
        <span key={status}>
          <span
            aria-hidden="true"
            className={`mr-1.5 inline-block size-2 rounded-full ${STATUS[status].dot}`}
          />
          {STATUS[status].label}: {meaning}{" "}
        </span>
      ))}
    </p>
  );
}
