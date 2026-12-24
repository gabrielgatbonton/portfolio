import portraits from "@/lib/portraits.generated.json";

type PortraitName = keyof typeof portraits;

type PortraitProps = {
  name: PortraitName;
  alt: string;
  /** The rendered width per breakpoint, so the browser picks the right file. */
  sizes: string;
  /** Load first: use for the largest image above the fold. */
  priority?: boolean;
  className?: string;
};

/**
 * A photo exported by `pnpm images` in AVIF and WebP, with a JPEG fallback.
 * Width and height reserve its space, so the layout doesn't shift as it loads.
 */
export function Portrait({ name, alt, sizes, priority = false, className = "" }: PortraitProps) {
  const { width, height, widths } = portraits[name];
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
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        className={`h-auto w-full rounded-lg border border-border bg-surface ${className}`}
      />
    </picture>
  );
}
