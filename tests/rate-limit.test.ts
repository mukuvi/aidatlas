import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  clientKeyFromRequest,
  rateLimitHeaders,
  __resetRateLimitsForTests,
} from "@/lib/rate-limit";

describe("rate limiter", () => {
  it("allows requests up to the limit and blocks after", () => {
    __resetRateLimitsForTests();
    const key = "test-key";
    const first = checkRateLimit(key, 2, 60_000);
    expect(first.ok).toBe(true);
    expect(first.remaining).toBe(1);
    const second = checkRateLimit(key, 2, 60_000);
    expect(second.ok).toBe(true);
    expect(second.remaining).toBe(0);
    const third = checkRateLimit(key, 2, 60_000);
    expect(third.ok).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("keeps separate buckets per key", () => {
    __resetRateLimitsForTests();
    checkRateLimit("a", 1, 60_000);
    expect(checkRateLimit("a", 1, 60_000).ok).toBe(false);
    expect(checkRateLimit("b", 1, 60_000).ok).toBe(true);
  });

  it("returns standard rate limit headers", () => {
    const allowed = { ok: true, remaining: 4, retryAfterSeconds: 0, limit: 5 };
    expect(rateLimitHeaders(allowed)).toEqual({
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Remaining": "4",
    });
    const blocked = { ok: false, remaining: 0, retryAfterSeconds: 9, limit: 5 };
    expect(rateLimitHeaders(blocked)["Retry-After"]).toBe("9");
  });

  it("derives a client key from forwarded headers", () => {
    const request = new Request("http://localhost", {
      headers: { "x-forwarded-for": "203.0.113.4, 10.0.0.1" },
    });
    expect(clientKeyFromRequest(request)).toBe("203.0.113.4");
    expect(clientKeyFromRequest(new Request("http://localhost"))).toBe("local");
  });
});
