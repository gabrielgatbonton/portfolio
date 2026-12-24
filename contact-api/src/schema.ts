import * as z from "zod";
import { LIMITS, MIN_ELAPSED_MS } from "./limits";

// No control characters at all: the name goes into the email subject, so this
// also stops CR/LF header injection.
const noControlCharacters = /^\P{Cc}*$/u;

const contactSchema = z.strictObject({
  name: z.string().trim().min(1).max(LIMITS.name).regex(noControlCharacters),
  email: z.string().trim().max(LIMITS.email).pipe(z.email()),
  message: z.string().trim().min(1).max(LIMITS.message),
  website: z.string().optional(),
  // Time on the page, measured in the browser. A duration rather than a
  // timestamp, so a visitor's wrong clock can't block them.
  elapsedMs: z.number().int().nonnegative(),
});

export type ContactMessage = { name: string; email: string; message: string };

export type ValidationResult =
  | { kind: "ok"; data: ContactMessage }
  /** The honeypot was filled. Answer as if it worked and send nothing. */
  | { kind: "spam" }
  /** Valid but sent too quickly. A person using autofill can get here, so they may retry. */
  | { kind: "too-fast" }
  /** Names the top-level fields that failed. Empty when the body itself has the wrong shape. */
  | { kind: "invalid"; fields: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validate(body: unknown): ValidationResult {
  if (!isRecord(body)) return { kind: "invalid", fields: [] };

  // Checked first, so a bot learns nothing from the other fields.
  if (typeof body.website === "string" && body.website !== "") return { kind: "spam" };

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fields = new Set<string>();
    for (const issue of parsed.error.issues) {
      // Unknown keys are reported at the root, with no path.
      const field = issue.path[0];
      if (typeof field === "string") fields.add(field);
    }
    return { kind: "invalid", fields: [...fields] };
  }

  if (parsed.data.elapsedMs < MIN_ELAPSED_MS) return { kind: "too-fast" };

  const { name, email, message } = parsed.data;
  return { kind: "ok", data: { name, email, message } };
}
