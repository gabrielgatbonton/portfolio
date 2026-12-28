import fs from "node:fs";
import path from "node:path";

/** `icon` is a file name in assets/icons (copied from Simple Icons, CC0). Leave it out to show the name alone. */
export type Tool = { name: string; icon?: string; note?: string };

/** Reads the icon's path data at build time. A missing or unexpected file fails the build. */
function readIconPath(icon: string) {
  const file = path.join(process.cwd(), "assets", "icons", `${icon}.svg`);
  const d = fs.readFileSync(file, "utf8").match(/<path d="([^"]+)"/)?.[1];
  if (!d) throw new Error(`No path found in ${file}`);
  return d;
}

/** Tools as small single-color icons, each with its name always visible beside it. */
export function ToolList({ tools }: { tools: Tool[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-3">
      {tools.map(({ name, icon, note }) => (
        <li key={name} className="inline-flex items-center gap-2">
          {icon ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0 text-muted">
              <path d={readIconPath(icon)} />
            </svg>
          ) : null}
          {note ? `${name} ${note}` : name}
        </li>
      ))}
    </ul>
  );
}
