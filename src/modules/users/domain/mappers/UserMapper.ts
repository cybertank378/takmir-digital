import type { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { PublicUserDTO } from "@/modules/users/domain/types/UserTypes";

export function toPublicUserDTO(entity: UserEntity): PublicUserDTO {
  return entity.toPublicDTO();
}
