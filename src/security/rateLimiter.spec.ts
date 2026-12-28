import { describe, expect, it } from "vitest";
import {
  type AuthRateLimiters,
  createInMemoryAuthRateLimiters,
  getAuthRateLimiter,
  type RateLimiterPort,
  SlidingWindowRateLimiter,
  setAuthRateLimiters,
} from "@/security/rateLimiter";

describe("SlidingWindowRateLimiter", () => {
  it("allows requests within quota and blocks when limit is reached", () => {
    const limiter = new SlidingWindowRateLimiter(3, 60_000);
    const t0 = 1_000_000;

    expect(limiter.consume("1.2.3.4", t0)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterSeconds: 0,
    });
    expect(limiter.consume("1.2.3.4", t0 + 1_000).allowed).toBe(true);
    expect(limiter.consume("1.2.3.4", t0 + 2_000)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = limiter.consume("1.2.3.4", t0 + 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(57);
  });

  it("recovers quota once the sliding window expires", () => {
    const limiter = new SlidingWindowRateLimiter(2, 10_000);
    const t0 = 5_000_000;

    expect(limiter.consume("ip-a", t0).allowed).toBe(true);
    expect(limiter.consume("ip-a", t0 + 100).allowed).toBe(true);
    expect(limiter.consume("ip-a", t0 + 200).allowed).toBe(false);

    expect(limiter.consume("ip-a", t0 + 10_001).allowed).toBe(true);
  });

  it("evicts oldest key when maxKeys capacity is exceeded", () => {
    const limiter = new SlidingWindowRateLimiter(1, 60_000, 2);
    const t0 = 2_000_000;

    expect(limiter.consume("ip-1", t0).allowed).toBe(true);
    expect(limiter.consume("ip-1", t0 + 1).allowed).toBe(false);
    expect(limiter.consume("ip-2", t0 + 2).allowed).toBe(true);
    expect(limiter.consume("ip-3", t0 + 3).allowed).toBe(true);

    // ip-1 was evicted when ip-3 was added, so it can consume again
    expect(limiter.consume("ip-1", t0 + 4).allowed).toBe(true);
  });

  it("supports swapping RateLimiterPort store via setAuthRateLimiters", async () => {
    const asyncMockLimiter: RateLimiterPort = {
      async consume() {
        return { allowed: false, remaining: 0, retryAfterSeconds: 42 };
      },
    };
    const customStore: AuthRateLimiters = {
      ...createInMemoryAuthRateLimiters(),
      login: asyncMockLimiter,
    };

    try {
      setAuthRateLimiters(customStore);
      const result = await getAuthRateLimiter("login").consume("1.2.3.4");
      expect(result).toEqual({ allowed: false, remaining: 0, retryAfterSeconds: 42 });
    } finally {
      setAuthRateLimiters(createInMemoryAuthRateLimiters());
    }
  });
});
