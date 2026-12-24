// Bundles the Lambda into dist/index.mjs. Terraform zips it (infra/site/contact_api.tf).
import { build } from "esbuild";

await build({
  entryPoints: ["src/handler.ts"],
  outfile: "dist/index.mjs",
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  // Provided by the Lambda runtime.
  external: ["@aws-sdk/*"],
  minify: true,
  legalComments: "none",
  logLevel: "info",
});
