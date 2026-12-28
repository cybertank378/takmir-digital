import type { Prisma } from "@/libs/prisma";
import type { ProfileEntity } from "@/modules/profile/domain/entities/ProfileEntity";
import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export const PROFILE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  username: true,
  phone: true,
  avatar: true,
  role: true,
  status: true,
  mosqueId: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.UserSelect;

export type ProfileUserRow = Prisma.UserGetPayload<{
  select: typeof PROFILE_USER_SELECT;
}>;

export interface ProfileWhereInput {
  readonly id?: string;
  readonly email?: { readonly equals: string; readonly mode?: "insensitive" };
  readonly OR?: readonly (
    | { readonly name: { readonly contains: string; readonly mode: "insensitive" } }
    | { readonly email: { readonly contains: string; readonly mode: "insensitive" } }
    | { readonly username: { readonly contains: string; readonly mode: "insensitive" } }
  )[];
}

export class ProfileQueryBuilder {
  private where: ProfileWhereInput = {};
  private take = 10;
  private skip = 0;

  public withFilter(filter?: ProfileFilter): this {
    if (!filter) {
      this.where = {};
      return this;
    }

    const nextWhere: {
      id?: string;
      email?: { equals: string; mode: "insensitive" };
      OR?: (
        | { name: { contains: string; mode: "insensitive" } }
        | { email: { contains: string; mode: "insensitive" } }
        | { username: { contains: string; mode: "insensitive" } }
      )[];
    } = {};

    if (filter.userId) {
      nextWhere.id = filter.userId;
    }

    if (filter.email) {
      nextWhere.email = { equals: filter.email.trim().toLowerCase(), mode: "insensitive" };
    }

    if (filter.search?.trim()) {
      const q = filter.search.trim();
      nextWhere.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { username: { contains: q, mode: "insensitive" } },
      ];
    }

    this.where = nextWhere;
    return this;
  }

  public withPagination(page = 1, limit = 10): this {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    this.take = safeLimit;
    this.skip = (safePage - 1) * safeLimit;
    return this;
  }

  public build(): {
    readonly where: ProfileWhereInput;
    readonly take: number;
    readonly skip: number;
  } {
    return {
      where: this.where,
      take: this.take,
      skip: this.skip,
    };
  }

  public static buildFindByIdArgs(id: string, _include?: ProfileInclude) {
    return {
      where: { id },
      select: PROFILE_USER_SELECT,
    } satisfies Prisma.UserFindUniqueArgs;
  }

  public static buildPaginateArgs(params: {
    readonly page: number;
    readonly limit: number;
    readonly filter?: ProfileFilter;
    readonly include?: ProfileInclude;
  }) {
    const built = new ProfileQueryBuilder()
      .withFilter(params.filter)
      .withPagination(params.page, params.limit)
      .build();

    const where = built.where as unknown as Prisma.UserWhereInput;

    return {
      findManyArgs: {
        where,
        select: PROFILE_USER_SELECT,
        take: built.take,
        skip: built.skip,
        orderBy: { createdAt: "desc" as const },
      } satisfies Prisma.UserFindManyArgs,
      countArgs: { where } satisfies Prisma.UserCountArgs,
      take: built.take,
    };
  }

  public static buildCreateArgs(entity: ProfileEntity) {
    const emailPrefix = entity.email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "_") || "user";
    const resolvedUsername =
      entity.username?.trim() || `${emailPrefix}_${entity.userId.slice(0, 6)}`;

    return {
      data: {
        id: entity.userId,
        name: entity.name,
        email: entity.email,
        username: resolvedUsername,
        phone: entity.phone,
        avatar: entity.avatar,
        passwordHash: "",
        role: entity.role as Prisma.UserCreateInput["role"],
        status: (entity.status as Prisma.UserCreateInput["status"]) || "AKTIF",
        mosqueId: entity.mosqueId,
      },
      select: PROFILE_USER_SELECT,
    } satisfies Prisma.UserCreateArgs;
  }

  public static buildUpdateArgs(entity: ProfileEntity) {
    return {
      where: { id: entity.userId },
      data: {
        name: entity.name,
        email: entity.email,
        phone: entity.phone,
        avatar: entity.avatar,
        updatedAt: entity.metadata.updatedAt,
      },
      select: PROFILE_USER_SELECT,
    } satisfies Prisma.UserUpdateArgs;
  }

  public static buildSoftDeleteArgs(id: string) {
    return {
      where: { id },
      data: { status: "NONAKTIF" as Prisma.UserUpdateInput["status"] },
    } satisfies Prisma.UserUpdateArgs;
  }

  public static buildRestoreArgs(id: string) {
    return {
      where: { id },
      data: { status: "AKTIF" as Prisma.UserUpdateInput["status"] },
      select: PROFILE_USER_SELECT,
    } satisfies Prisma.UserUpdateArgs;
  }
}
