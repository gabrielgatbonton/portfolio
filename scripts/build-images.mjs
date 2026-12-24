// Exports responsive portrait and screenshot sizes for the static site: `pnpm images`.
// The static export has no image optimizer, so sizes are made here and committed.
// sharp writes no metadata unless asked, so EXIF, XMP, ICC and C2PA data are
// all dropped from the outputs.
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(ROOT, "assets", "photos");
const OUT_DIR = path.join(ROOT, "public", "images");
const MANIFEST = path.join(ROOT, "lib", "portraits.generated.json");

/** Displayed at most ~18rem wide, so 960px covers 3x screens. */
const PORTRAITS = {
  "portrait-home": [240, 480, 720],
  "portrait-about": [320, 640, 960],
};

const FORMATS = {
  avif: (img) => img.avif({ quality: 50, effort: 6 }),
  webp: (img) => img.webp({ quality: 74 }),
  jpg: (img) => img.jpeg({ quality: 78, mozjpeg: true }),
};

await fs.mkdir(OUT_DIR, { recursive: true });
const manifest = {};

for (const [name, wanted] of Object.entries(PORTRAITS)) {
  const source = path.join(SOURCE_DIR, `${name}.jpg`);
  const { width, height } = await sharp(source).metadata();
  const widths = wanted.filter((w) => w <= width);

  for (const w of widths) {
    for (const [ext, encode] of Object.entries(FORMATS)) {
      const out = path.join(OUT_DIR, `${name}-${w}.${ext}`);
      await encode(sharp(source).rotate().resize({ width: w })).toFile(out);
    }
  }

  manifest[name] = { width, height, widths };
  console.log(`${name}: ${widths.join(", ")} px`);
}

await fs.writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

// Product screenshots. The source PNGs stay out of git (assets/screenshots/ is
// ignored); the exported files and their manifest are committed. Without a
// source, the existing exports and manifest entry are kept as they are.
const SHOT_DIR = path.join(ROOT, "assets", "screenshots");
const SHOT_MANIFEST = path.join(ROOT, "lib", "screenshots.generated.json");

/** Widths cover each image's largest rendered size at 2x (see components/Screenshot.tsx). */
const SCREENSHOTS = {
  // Wide breakout column, at most 64rem (1024px).
  "calculator-estimate": [480, 720, 1080, 1440, 1942],
  // Left of the pair: 529px in the 703px reading column, full column width on phones.
  "calculator-start": [480, 720, 1080],
  // Right of the pair: 150px beside it, at most 15rem (240px) when stacked.
  "calculator-mobile": [320, 480],
  // Work card: 325px each side by side from 640px; full card width (at most
  // 558px) when stacked on phones.
  "website-home": [325, 650, 960, 1120],
  "website-product": [325, 650, 960, 1120],
};

/** Crop from the bottom to this source height, so a pair shares one aspect ratio. */
const CROP_HEIGHT = {
  "website-product": 740, // matches website-home (1942 x 740)
};

const SHOT_FORMATS = {
  // A little higher than the photos so interface text stays sharp.
  avif: (img) => img.avif({ quality: 60, effort: 6 }),
  webp: (img) => img.webp({ quality: 80 }),
  jpg: (img) => img.jpeg({ quality: 82, mozjpeg: true }),
};

const shots = JSON.parse(await fs.readFile(SHOT_MANIFEST, "utf8").catch(() => "{}"));
for (const [name, wanted] of Object.entries(SCREENSHOTS)) {
  const source = path.join(SHOT_DIR, `${name}.png`);
  if (!(await fs.stat(source).catch(() => null))) {
    console.log(`${name}: no source in assets/screenshots/, kept existing files`);
    continue;
  }
  const meta = await sharp(source).metadata();
  const width = meta.width;
  const height = Math.min(CROP_HEIGHT[name] ?? meta.height, meta.height);
  const widths = wanted.filter((w) => w <= width);
  const load = () => sharp(source).extract({ left: 0, top: 0, width, height });

  for (const w of widths) {
    for (const [ext, encode] of Object.entries(SHOT_FORMATS)) {
      const out = path.join(OUT_DIR, `${name}-${w}.${ext}`);
      await encode(load().resize({ width: w })).toFile(out);
    }
  }

  shots[name] = { width, height, widths };
  console.log(`${name}: ${widths.join(", ")} px`);
}
await fs.writeFile(SHOT_MANIFEST, `${JSON.stringify(shots, null, 2)}\n`);

// Social preview (Open Graph): 1200 x 630 with the portrait, name and headline,
// in Geist, the site's font, which Next.js ships for its own OG images.
const OG = { width: 1200, height: 630 };
const require = createRequire(import.meta.url);
const fontfile = path.join(
  path.dirname(require.resolve("next/package.json")),
  "dist/compiled/@vercel/og/Geist-Regular.ttf",
);
const textWidth = OG.width - OG.height - 72 - 56;

/** Pango markup rendered to a transparent PNG, wrapped to the text column. */
const text = (markup, size) =>
  sharp({
    text: {
      text: markup,
      font: `Geist ${size}`,
      fontfile,
      width: textWidth,
      dpi: 72,
      rgba: true,
      spacing: Math.round(size * 0.12),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });

const name = await text('<span foreground="#1c4587">Gabriel Gatbonton</span>', 30);
const headline = await text(
  '<span foreground="#1a1d23">I came to build software. I stayed to design the cloud it runs on.</span>',
  50,
);
const domain = await text('<span foreground="#586070">gabrielgatbonton.com</span>', 24);
const portrait = await sharp(path.join(SOURCE_DIR, "portrait-square.jpg"))
  .resize(OG.height, OG.height)
  .toBuffer();

const headlineTop = Math.round((OG.height - headline.info.height) / 2) + 10;
await sharp({
  create: { width: OG.width, height: OG.height, channels: 3, background: "#ffffff" },
})
  .composite([
    { input: portrait, left: OG.width - OG.height, top: 0 },
    {
      input: { create: { width: 12, height: OG.height, channels: 3, background: "#1c4587" } },
      left: 0,
      top: 0,
    },
    { input: name.data, left: 72, top: headlineTop - name.info.height - 28 },
    { input: headline.data, left: 72, top: headlineTop },
    { input: domain.data, left: 72, top: OG.height - 64 - domain.info.height },
  ])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(path.join(ROOT, "public", "og.jpg"));
console.log("og.jpg: 1200 x 630");
