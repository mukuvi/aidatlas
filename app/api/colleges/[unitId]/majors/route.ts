import { fetchMajors, GradBuddyError } from "@/lib/gradbuddy";
import {
  checkRateLimit,
  clientKeyFromRequest,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import type { DegreeType } from "@/lib/types";

export const runtime = "nodejs";

const DEGREES = new Set<DegreeType>(["bachelors", "associates", "masters"]);

export async function GET(
  request: Request,
  context: { params: Promise<{ unitId: string }> },
) {
  const rate = checkRateLimit(
    `majors:${clientKeyFromRequest(request)}`,
    180,
    60_000,
  );
  const headers = {
    ...rateLimitHeaders(rate),
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  };
  if (!rate.ok) {
    return Response.json(
      { error: "Too many requests. Please wait a moment.", majors: [] },
      { status: 429, headers },
    );
  }

  const { unitId } = await context.params;
  if (!/^\d{1,12}$/.test(unitId)) {
    return Response.json(
      { error: "That college id is not valid.", majors: [] },
      { status: 400, headers },
    );
  }

  const url = new URL(request.url);
  const degreeParam = (url.searchParams.get("degree_type") ??
    "bachelors") as DegreeType;
  if (!DEGREES.has(degreeParam)) {
    return Response.json(
      { error: "Choose a supported degree type.", majors: [] },
      { status: 400, headers },
    );
  }

  try {
    const majors = await fetchMajors(unitId, degreeParam);
    return Response.json({ majors }, { headers });
  } catch (error) {
    if (error instanceof GradBuddyError) {
      const status =
        error.status >= 400 && error.status <= 599 ? error.status : 502;
      return Response.json(
        { error: error.message, majors: [] },
        { status, headers: { ...headers, "Cache-Control": "no-store" } },
      );
    }
    return Response.json(
      { error: "We could not load majors for that college.", majors: [] },
      { status: 502, headers: { ...headers, "Cache-Control": "no-store" } },
    );
  }
}
