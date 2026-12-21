import { POPULAR_COLLEGE_IDS } from "@/lib/sample";
import { fetchColleges, GradBuddyError } from "@/lib/gradbuddy";
import {
  checkRateLimit,
  clientKeyFromRequest,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import type { CollegeSummary } from "@/lib/types";

export const runtime = "nodejs";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function publicCollege(college: CollegeSummary): CollegeSummary {
  return {
    unit_id: college.unit_id,
    name: college.name,
    short_name: college.short_name,
    city: college.city,
    state: college.state,
    sector: college.sector,
    degrees: college.degrees,
    default_housing: college.default_housing,
  };
}

function scoreCollege(college: CollegeSummary, query: string): number {
  const name = normalize(college.name);
  const shortName = normalize(college.short_name ?? "");
  const city = normalize(college.city ?? "");
  if (name === query || shortName === query) return 0;
  if (name.startsWith(query)) return 1;
  if (shortName.startsWith(query)) return 2;
  if (name.split(" ").some((word) => word.startsWith(query))) return 3;
  if (name.includes(query)) return 4;
  if (city.startsWith(query)) return 5;
  if (shortName.includes(query)) return 6;
  return 100;
}

export async function GET(request: Request) {
  const rate = checkRateLimit(
    `colleges:${clientKeyFromRequest(request)}`,
    180,
    60_000,
  );
  const headers = {
    ...rateLimitHeaders(rate),
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  };
  if (!rate.ok) {
    return Response.json(
      { error: "Too many searches. Please wait a moment.", colleges: [] },
      { status: 429, headers },
    );
  }

  const url = new URL(request.url);
  const q = normalize(url.searchParams.get("q") ?? "");
  const state = (url.searchParams.get("state") ?? "").toUpperCase();
  const limitParam = Number(url.searchParams.get("limit") ?? "8");
  const limit = Number.isFinite(limitParam)
    ? Math.min(20, Math.max(1, Math.floor(limitParam)))
    : 8;

  try {
    const all = await fetchColleges();
    let pool = state ? all.filter((college) => college.state === state) : all;

    if (!q && !state) {
      const byId = new Map(all.map((college) => [college.unit_id, college]));
      pool = POPULAR_COLLEGE_IDS.map((id) => byId.get(id)).filter(
        (college): college is CollegeSummary => Boolean(college),
      );
      return Response.json(
        { colleges: pool.slice(0, limit).map(publicCollege) },
        { headers },
      );
    }

    let matched: CollegeSummary[];
    if (!q) {
      matched = [...pool]
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(0, limit);
    } else {
      const tokens = q.split(" ").filter(Boolean);
      matched = pool
        .filter((college) => {
          const haystack = normalize(
            `${college.name} ${college.short_name ?? ""} ${college.alias ?? ""} ${college.city ?? ""} ${college.state ?? ""}`,
          );
          return tokens.every((token) => haystack.includes(token));
        })
        .map((college) => ({ college, score: scoreCollege(college, q) }))
        .sort(
          (a, b) =>
            a.score - b.score || a.college.name.localeCompare(b.college.name),
        )
        .slice(0, limit)
        .map((entry) => entry.college);
    }

    return Response.json(
      { colleges: matched.map(publicCollege) },
      { headers },
    );
  } catch (error) {
    const message =
      error instanceof GradBuddyError
        ? error.message
        : "We could not load the college list right now.";
    return Response.json(
      { error: message, colleges: [] },
      { status: 502, headers: { ...headers, "Cache-Control": "no-store" } },
    );
  }
}
