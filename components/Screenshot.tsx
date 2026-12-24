import type { CSSProperties } from "react";
import screenshots from "@/lib/screenshots.generated.json";

export type ScreenshotName = keyof typeof screenshots;

/*
 * Rendered widths, for the `sizes` attribute. The reading column is 70ch of
 * Geist at 16px (743px, measured) minus 2.5rem of padding: 703px at most, and
 * 100vw - 2.5rem below 743px. Widths in scripts/build-images.mjs cover these
 * sizes at 2x. Re-measure if the font or the column changes.
 */
const COLUMN = 703;
const COLUMN_MIN_VIEWPORT = "743px";

/** Wide breakout column: min(100vw - 2.5rem, 64rem). */
const BREAKOUT_SIZES = "(min-width: 66.5rem) 64rem, calc(100vw - 2.5rem)";

type ImageProps = {
  name: ScreenshotName;
  /** Describes what the screenshot shows. */
  alt: string;
  /** The rendered width per breakpoint, so the browser picks the right file. */
  sizes: string;
  /** Load at once: only for a screenshot on the first screen. */
  eager?: boolean;
  className?: string;
};

/**
 * A screenshot exported by `pnpm images` in AVIF and WebP, with a JPEG fallback.
 * Width and height reserve its space, so the layout doesn't shift as it loads.
 * The thin border uses the theme token, so it works in light and dark mode.
 */
function ScreenshotImage({ name, alt, sizes, eager = false, className = "" }: ImageProps) {
  const { width, height, widths } = screenshots[name];
  const srcSet = (ext: string) =>
    widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(", ");
  const largest = widths[widths.length - 1];

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`/images/${name}-${largest}.jpg`}
        srcSet={srcSet("jpg")}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`block h-auto w-full rounded-md border border-border bg-surface ${className}`}
      />
    </picture>
  );
}

export type ScreenshotItem = { name: ScreenshotName; alt: string; caption: string };

/** One screenshot in the wide breakout column, with its caption. */
export function Screenshot({ name, alt, caption, eager = false }: ScreenshotItem & { eager?: boolean }) {
  return (
    <figure className="breakout my-10">
      <ScreenshotImage name={name} alt={alt} sizes={BREAKOUT_SIZES} eager={eager} />
      <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

const ratio = (name: ScreenshotName) => screenshots[name].width / screenshots[name].height;

/**
 * A desktop screenshot and a phone screenshot side by side in the reading
 * column, sized so their heights match. On small screens they stack, and the
 * phone one stays narrow (at most 15rem), never stretched.
 */
export function ScreenshotPair({ wide, narrow }: { wide: ScreenshotItem; narrow: ScreenshotItem }) {
  // Columns in proportion to each image's aspect ratio give equal heights.
  const wideShare = ratio(wide.name) / (ratio(wide.name) + ratio(narrow.name));
  const style = { "--pair-cols": `${ratio(wide.name)}fr ${ratio(narrow.name)}fr` } as CSSProperties;
  // From 640px: each image's share of the column, less the 1.5rem gap.
  const share = (s: number, below: string) =>
    `(min-width: ${COLUMN_MIN_VIEWPORT}) ${Math.round((COLUMN - 24) * s)}px, (min-width: 640px) calc((100vw - 4rem) * ${s.toFixed(3)}), ${below}`;
  const wideSizes = share(wideShare, "calc(100vw - 2.5rem)");
  const narrowSizes = share(1 - wideShare, "min(15rem, calc(100vw - 2.5rem))");

  return (
    <div className="my-10 grid items-start gap-6 sm:grid-cols-(--pair-cols)" style={style}>
      <figure>
        <ScreenshotImage name={wide.name} alt={wide.alt} sizes={wideSizes} />
        <figcaption className="mt-3 text-center text-sm text-muted">{wide.caption}</figcaption>
      </figure>
      <figure className="mx-auto w-full max-w-[15rem] sm:max-w-none">
        <ScreenshotImage name={narrow.name} alt={narrow.alt} sizes={narrowSizes} />
        <figcaption className="mt-3 text-center text-sm text-muted">{narrow.caption}</figcaption>
      </figure>
    </div>
  );
}

/**
 * Screenshots on a Work card. From 640px, two side by side, each at most
 * (703 - 42 card padding and border - 12 gap) / 2 = 325px wide. Below that
 * they stack at the full card width, 100vw - 2.5rem - 42px.
 * Give a pair the same aspect ratio (see CROP_HEIGHT in scripts/build-images.mjs)
 * so the captions line up.
 */
export function CardScreenshots({ items }: { items: ScreenshotItem[] }) {
  const sizes = `(min-width: ${COLUMN_MIN_VIEWPORT}) ${Math.ceil((COLUMN - 54) / 2)}px, (min-width: 640px) calc((100vw - 2.5rem - 54px) / 2), calc(100vw - 2.5rem - 42px)`;
  return (
    <div className="mt-4 grid items-start gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <figure key={item.name}>
          <ScreenshotImage name={item.name} alt={item.alt} sizes={sizes} />
          <figcaption className="mt-2 text-xs text-muted">{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
