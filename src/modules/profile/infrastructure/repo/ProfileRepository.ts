import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import { prisma } from "@/libs/prisma";
import { ProfileQueryBuilder } from "@/modules/profile/domain/builders/ProfileQueryBuilder";
import type { ProfileEntity } from "@/modules/profile/domain/entities/ProfileEntity";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper, type ProfileRecord } from "@/modules/profile/domain/mappers/ProfileMapper";
import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export class ProfileRepository implements ProfileRepositoryPort {
  public async findById(id: string, include?: ProfileInclude): Promise<ProfileEntity | null> {
    const record = await prisma.user.findUnique(ProfileQueryBuilder.buildFindByIdArgs(id, include));

    return record ? ProfileMapper.toDomain(record as unknown as ProfileRecord) : null;
  }

  public async paginate(params: {
    readonly page: number;
    readonly limit: number;
    readonly filter?: ProfileFilter;
    readonly include?: ProfileInclude;
  }): Promise<PaginatedResultDTO<ProfileEntity>> {
    const { findManyArgs, countArgs, take } = ProfileQueryBuilder.buildPaginateArgs(params);

    const [records, total] = await Promise.all([
      prisma.user.findMany(findManyArgs),
      prisma.user.count(countArgs),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / take));

    return {
      items: records.map((r) => ProfileMapper.toDomain(r as unknown as ProfileRecord)),
      page: params.page,
      limit: take,
      total,
      totalPages,
    };
  }

  public async create(entity: ProfileEntity): Promise<ProfileEntity> {
    const record = await prisma.user.create(ProfileQueryBuilder.buildCreateArgs(entity));

    return ProfileMapper.toDomain(record as unknown as ProfileRecord);
  }

  public async update(entity: ProfileEntity): Promise<ProfileEntity> {
    // Role dan username tidak disertakan pada payload update profil pengguna.
    const record = await prisma.user.update(ProfileQueryBuilder.buildUpdateArgs(entity));

    return ProfileMapper.toDomain(record as unknown as ProfileRecord);
  }

  public async softDelete(id: string): Promise<void> {
    await prisma.user.update(ProfileQueryBuilder.buildSoftDeleteArgs(id));
  }

  public async restore(id: string): Promise<ProfileEntity> {
    const record = await prisma.user.update(ProfileQueryBuilder.buildRestoreArgs(id));

    return ProfileMapper.toDomain(record as unknown as ProfileRecord);
  }
}
