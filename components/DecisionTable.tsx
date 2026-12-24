import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

export const DECISION_TABLE_INTRO =
  "The options I didn't choose aren't wrong. They suit other situations. The last column says why the chosen one fit here, and what we gave up for it.";

type WithChildren = { children?: ReactNode };

function ChosenMark() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="mr-1.5 inline-block size-3.5 -translate-y-px text-accent"
      >
        <path
          d="M3 8.5 6.5 12 13 4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sr-only">Chosen: </span>
    </>
  );
}

/**
 * Walks the table MDX produced and marks the second cell of every body row,
 * the "Chosen" column. Header cells (th) are left alone.
 */
export function markChosen(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<WithChildren>(child)) return child;

    if (child.type === "tr") {
      let cellIndex = 0;
      const cells = Children.map(child.props.children, (cell) => {
        if (!isValidElement<WithChildren & { className?: string }>(cell)) return cell;
        const index = cellIndex++;
        if (cell.type !== "td" || index !== 1) return cell;
        return cloneElement(cell as ReactElement<WithChildren & { className?: string }>, {
          className: "chosen",
          children: (
            <>
              <ChosenMark />
              {cell.props.children}
            </>
          ),
        });
      });
      return cloneElement(child, { children: cells });
    }

    if (child.props.children === undefined) return child;
    return cloneElement(child, { children: markChosen(child.props.children) });
  });
}

/**
 * Wraps a Decision | Chosen | Not chosen | Why, and what it costs table in MDX:
 * adds the shared intro line and makes the chosen option stand out.
 */
export function DecisionTable({ children }: WithChildren) {
  return (
    <div className="decision-table">
      <p className="text-muted">{DECISION_TABLE_INTRO}</p>
      {markChosen(children)}
    </div>
  );
}
