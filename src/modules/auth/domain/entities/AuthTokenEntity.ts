import { BaseEntity } from "@/core/base/BaseEntity";
import type { DomainAuthTokenType } from "@/modules/auth/domain/types/AuthTypes";

export const OTP_EXPIRY_MINUTES = 15;
export const MAX_OTP_ATTEMPTS = 5;
export const OTP_LOCKOUT_MINUTES = 15;

export interface AuthTokenProps {
  readonly userId: string;
  readonly type: DomainAuthTokenType;
  readonly tokenHash: string;
  readonly expiresAt: Date;
  readonly attempts: number;
  readonly lockUntil: Date | null;
  readonly consumedAt: Date | null;
  readonly createdAt: Date;
}

export class AuthTokenEntity extends BaseEntity<AuthTokenProps> {
  private constructor(id: string, props: AuthTokenProps) {
    super(id, props);
  }

  static reconstitute(id: string, props: AuthTokenProps): AuthTokenEntity {
    return new AuthTokenEntity(id, props);
  }

  get userId(): string {
    return this.props.userId;
  }

  get type(): DomainAuthTokenType {
    return this.props.type;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get attempts(): number {
    return this.props.attempts;
  }

  get lockUntil(): Date | null {
    return this.props.lockUntil;
  }

  get consumedAt(): Date | null {
    return this.props.consumedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  isConsumed(): boolean {
    return this.props.consumedAt !== null;
  }

  isExpired(now: Date): boolean {
    return now.getTime() > this.props.expiresAt.getTime();
  }

  isLocked(now: Date): boolean {
    return this.props.lockUntil !== null && now.getTime() < this.props.lockUntil.getTime();
  }

  recordFailedAttempt(now: Date): AuthTokenEntity {
    const nextAttempts = this.props.attempts + 1;
    const lockUntil =
      nextAttempts >= MAX_OTP_ATTEMPTS
        ? new Date(now.getTime() + OTP_LOCKOUT_MINUTES * 60 * 1000)
        : this.props.lockUntil;

    return new AuthTokenEntity(this.id, {
      ...this.props,
      attempts: nextAttempts,
      lockUntil,
    });
  }

  consume(now: Date): AuthTokenEntity {
    return new AuthTokenEntity(this.id, {
      ...this.props,
      consumedAt: now,
    });
  }
}
