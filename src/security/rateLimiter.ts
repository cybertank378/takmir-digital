export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

/**
 * Port abstrak rate limiter sehingga implementasi in-memory (dev/single-instance)
 * dapat diganti dengan store terdistribusi (Redis/Upstash) pada produksi multi-instance.
 */
export interface RateLimiterPort {
  consume(key: string, now?: number): RateLimitResult | Promise<RateLimitResult>;
}

export type AuthRateLimiterKey =
  | "login"
  | "register"
  | "forgotPassword"
  | "verifyEmail"
  | "resetPassword";

export type AuthRateLimiters = Readonly<Record<AuthRateLimiterKey, RateLimiterPort>>;

/**
 * In-memory sliding-window rate limiter with bounded key capacity to prevent
 * unbounded memory growth under distributed abuse.
 */
export class SlidingWindowRateLimiter implements RateLimiterPort {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
    private readonly maxKeys = 10_000,
  ) {}

  consume(key: string, now = Date.now()): RateLimitResult {
    const windowStart = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > windowStart);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, recent);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    if (!this.hits.has(key) && this.hits.size >= this.maxKeys) {
      const firstKey = this.hits.keys().next().value;
      if (firstKey !== undefined) {
        this.hits.delete(firstKey);
      }
    }

    recent.push(now);
    this.hits.set(key, recent);

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSeconds: 0,
    };
  }
}

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export function createInMemoryAuthRateLimiters(): AuthRateLimiters {
  return {
    login: new SlidingWindowRateLimiter(10, FIFTEEN_MINUTES_MS),
    register: new SlidingWindowRateLimiter(5, FIFTEEN_MINUTES_MS),
    forgotPassword: new SlidingWindowRateLimiter(5, FIFTEEN_MINUTES_MS),
    verifyEmail: new SlidingWindowRateLimiter(10, FIFTEEN_MINUTES_MS),
    resetPassword: new SlidingWindowRateLimiter(10, FIFTEEN_MINUTES_MS),
  };
}

let activeAuthRateLimiters: AuthRateLimiters = createInMemoryAuthRateLimiters();

export function setAuthRateLimiters(store: AuthRateLimiters): void {
  activeAuthRateLimiters = store;
}

export function getAuthRateLimiter(key: AuthRateLimiterKey): RateLimiterPort {
  return activeAuthRateLimiters[key];
}

export const authRateLimiters: AuthRateLimiters = {
  get login() {
    return activeAuthRateLimiters.login;
  },
  get register() {
    return activeAuthRateLimiters.register;
  },
  get forgotPassword() {
    return activeAuthRateLimiters.forgotPassword;
  },
  get verifyEmail() {
    return activeAuthRateLimiters.verifyEmail;
  },
  get resetPassword() {
    return activeAuthRateLimiters.resetPassword;
  },
};
