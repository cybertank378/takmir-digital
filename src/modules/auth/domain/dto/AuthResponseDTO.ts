export type { SessionPayload } from "@/modules/auth/domain/types/AuthTypes";
export type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface AuthActionMessageResponseDTO {
  readonly message: string;
}
