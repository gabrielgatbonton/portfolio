type BeforeAfterProps = { before: string; after: string };

/**
 * A value before and after the work. The visible words "Before" and "After" carry the meaning,
 * so it never depends on color; the arrow is decorative. The before column is
 * only as wide as its value, so before, arrow and after read as one group. Long values wrap.
 */
export function BeforeAfter({ before, after }: BeforeAfterProps) {
  return (
    <div className="grid grid-cols-[auto_auto_1fr] items-start gap-x-3 leading-snug">
      <p>
        <span className="block text-xs text-muted">Before</span>{" "}
        <span className="mt-0.5 block text-muted">{before}</span>
      </p>
      <span aria-hidden="true" className="pt-[1.125rem] text-muted">→</span>{" "}
      <p>
        <span className="block text-xs text-muted">After</span>{" "}
        <span className="mt-0.5 block font-semibold text-accent">{after}</span>
      </p>
    </div>
  );
}
