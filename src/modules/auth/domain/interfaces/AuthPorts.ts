import type { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  DomainAuthTokenType,
  RegisterMosqueInput,
  SessionPayload,
} from "@/modules/auth/domain/types/AuthTypes";
import type { UserEntity } from "@/modules/users/domain/entities/UserEntity";

export interface CreateAuthTokenInput {
  readonly userId: string;
  readonly type: DomainAuthTokenType;
  readonly tokenHash: string;
  readonly expiresAt: Date;
}

export interface AuthTokenRepositoryPort {
  findLatestActiveByUserAndType(
    userId: string,
    type: DomainAuthTokenType,
  ): Promise<AuthTokenEntity | null>;
  create(input: CreateAuthTokenInput): Promise<AuthTokenEntity>;
  update(token: AuthTokenEntity): Promise<AuthTokenEntity>;
  invalidateExisting(userId: string, type: DomainAuthTokenType): Promise<void>;
}

export interface OtpGeneratorPort {
  generateSixDigitOtp(): string;
  hashOtp(otp: string): string;
  verifyOtpHash(otp: string, expectedHash: string): boolean;
}

export interface EmailMessage {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
}

export interface EmailSenderPort {
  send(message: EmailMessage): Promise<void>;
}

export interface SessionManagerPort {
  signSession(payload: SessionPayload): Promise<string>;
  verifySession(token: string): Promise<SessionPayload | null>;
  setSessionCookie(token: string): Promise<void>;
  clearSessionCookie(): Promise<void>;
}

export interface RegionLookupPort {
  existsDistrictAndSubDistrict(districtCode: string, subDistrictCode: string): Promise<boolean>;
}

export interface RegistrationTransactionInput {
  readonly mosque: RegisterMosqueInput;
  readonly user: {
    readonly name: string;
    readonly email: string;
    readonly username: string;
    readonly phone: string;
    readonly passwordHash: string;
  };
  readonly token: {
    readonly tokenHash: string;
    readonly expiresAt: Date;
  };
}

export interface RegistrationTransactionResult {
  readonly user: UserEntity;
  readonly mosqueId: string;
  readonly ltmnuCode: string | null;
}

export interface RegistrationTransactionPort {
  execute(input: RegistrationTransactionInput): Promise<RegistrationTransactionResult>;
}
