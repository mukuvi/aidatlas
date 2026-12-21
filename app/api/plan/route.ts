import { buildPlanForOffer, GradBuddyError } from "@/lib/gradbuddy";
import { firstIssueMessage, planRequestSchema } from "@/lib/schemas";
import {
  checkRateLimit,
  clientKeyFromRequest,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import type { PlanApiError } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_CHARS = 16_384;

export async function POST(request: Request) {
  const rate = checkRateLimit(
    `plan:${clientKeyFromRequest(request)}`,
    90,
    60_000,
  );
  const baseHeaders = rateLimitHeaders(rate);
  if (!rate.ok) {
    return Response.json(
      {
        error: "Too many plan requests. Please wait a moment and try again.",
        retry_after: rate.retryAfterSeconds,
      } satisfies PlanApiError,
      { status: 429, headers: baseHeaders },
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_CHARS) {
    return Response.json(
      { error: "That request is too large." } satisfies PlanApiError,
      { status: 413, headers: baseHeaders },
    );
  }

  let bodyText: string;
  try {
    bodyText = await request.text();
  } catch {
    return Response.json(
      { error: "We could not read that request." } satisfies PlanApiError,
      { status: 400, headers: baseHeaders },
    );
  }

  if (bodyText.length > MAX_BODY_CHARS) {
    return Response.json(
      { error: "That request is too large." } satisfies PlanApiError,
      { status: 413, headers: baseHeaders },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(bodyText);
  } catch {
    return Response.json(
      { error: "Please send valid JSON." } satisfies PlanApiError,
      { status: 400, headers: baseHeaders },
    );
  }

  const parsed = planRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const issue = firstIssueMessage(parsed.error);
    return Response.json(
      {
        error: issue.message,
        field: issue.field,
      } satisfies PlanApiError,
      { status: 400, headers: baseHeaders },
    );
  }

  try {
    const result = await buildPlanForOffer(parsed.data);
    return Response.json(result, {
      status: 200,
      headers: {
        ...baseHeaders,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof GradBuddyError) {
      const status =
        error.status >= 400 && error.status <= 599 ? error.status : 502;
      const payload: PlanApiError = { error: error.message };
      if (error.field) payload.field = error.field;
      if (error.reason) payload.reason = error.reason;
      if (typeof error.retryAfter === "number") {
        payload.retry_after = error.retryAfter;
      }
      if (error.closest) payload.closest = error.closest;
      if (error.see) payload.see = error.see;
      if (error.contact) payload.contact = error.contact;
      const headers: Record<string, string> = { ...baseHeaders };
      if (typeof error.retryAfter === "number") {
        headers["Retry-After"] = String(error.retryAfter);
      }
      return Response.json(payload, { status, headers });
    }

    console.error("Unexpected plan error", error);
    return Response.json(
      {
        error: "Something went wrong while building this plan. Please try again.",
      } satisfies PlanApiError,
      { status: 500, headers: baseHeaders },
    );
  }
}
