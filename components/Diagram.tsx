import fs from "node:fs";
import path from "node:path";

type DiagramProps = {
  /** Path under public/, e.g. /diagrams/example.svg */
  src: string;
  /** Describes the architecture; required for accessibility. */
  alt: string;
  caption?: string;
};

/** Reads one of our own SVGs from public/. A missing file fails the build. */
export function readDiagramSvg(src: string) {
  return fs.readFileSync(path.join(process.cwd(), "public", src), "utf8");
}

/**
 * Architecture diagram in the wide breakout column.
 * The SVG is inlined at build time so it picks up the site's fonts and theme
 * tokens, which an <img> cannot. A missing file fails the build.
 * Below 760px the figure is narrower than the 720px minimum, so it scrolls.
 */
export function Diagram({ src, alt, caption }: DiagramProps) {
  const svg = readDiagramSvg(src);

  return (
    <figure className="breakout my-10">
      <div role="region" aria-label={alt} tabIndex={0} className="overflow-x-auto">
        <div
          role="img"
          aria-label={alt}
          className="min-w-[720px] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          // Our own SVGs from public/, never user input.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      <p className="mt-2 text-center text-xs text-muted min-[760px]:hidden">
        Scroll sideways to see the full diagram
      </p>
      {caption ? (
        <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
