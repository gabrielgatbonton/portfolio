import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import type { ContactErrorCode, ContactResponse } from "./limits";
import { readBody, type HttpApiEvent } from "./request";
import { validate, type ContactMessage } from "./schema";

type Event = HttpApiEvent & { requestContext: { requestId: string } };
type Result = { statusCode: number; headers: Record<string, string>; body: string };

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

const FROM_ADDRESS = requiredEnv("FROM_ADDRESS");
const TO_ADDRESS = requiredEnv("TO_ADDRESS");

// Region comes from the Lambda environment. The runtime provides the SDK.
const ses = new SESv2Client({});

// Never 403 or 404: CloudFront swaps those for the site's HTML 404 page.
function respond(statusCode: number, body: ContactResponse): Result {
  return {
    statusCode,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(body),
  };
}

function fail(statusCode: number, error: ContactErrorCode, fields?: string[]): Result {
  return respond(statusCode, fields ? { ok: false, error, fields } : { ok: false, error });
}

// Logs carry no name, address or message: only what happened.
function log(requestId: string, outcome: string, detail?: Record<string, unknown>) {
  console.log(JSON.stringify({ requestId, outcome, ...detail }));
}

async function send({ name, email, message }: ContactMessage) {
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: FROM_ADDRESS,
      Destination: { ToAddresses: [TO_ADDRESS] },
      ReplyToAddresses: [email],
      Content: {
        Simple: {
          Subject: { Data: `Portfolio contact from ${name}`, Charset: "UTF-8" },
          Body: {
            Text: { Data: `From: ${name} <${email}>\n\n${message}\n`, Charset: "UTF-8" },
          },
        },
      },
    }),
  );
}

export async function handler(event: Event): Promise<Result> {
  const { requestId } = event.requestContext;

  const read = readBody(event);
  if (read.kind === "error") {
    log(requestId, "rejected", { reason: read.error });
    return fail(read.status, read.error);
  }

  const result = validate(read.body);
  switch (result.kind) {
    case "spam":
      log(requestId, "spam");
      return respond(200, { ok: true });
    case "invalid":
      log(requestId, "rejected", { reason: "invalid", fields: result.fields });
      return fail(400, "invalid", result.fields);
    case "too-fast":
      log(requestId, "rejected", { reason: "too-fast" });
      return fail(400, "too-fast");
  }

  try {
    await send(result.data);
  } catch (error) {
    // SES error messages can quote addresses, so log only the name and status.
    const name = error instanceof Error ? error.name : "UnknownError";
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    log(requestId, "send-failed", { error: name, status });
    return fail(502, "send-failed");
  }

  log(requestId, "sent");
  return respond(200, { ok: true });
}
