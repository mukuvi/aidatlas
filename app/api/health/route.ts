import { fetchGradBuddyHealth } from "@/lib/gradbuddy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const upstream = await fetchGradBuddyHealth();
  return Response.json(
    {
      app: "aidatlas",
      status: upstream.ok ? "ok" : "degraded",
      ok: upstream.ok,
      upstream: {
        name: "GradBuddy Plan API",
        ok: upstream.ok,
        version: upstream.version,
        engine: upstream.engine,
        link_origin: upstream.link_origin,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
