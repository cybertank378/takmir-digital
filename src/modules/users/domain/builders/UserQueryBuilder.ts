import type { Prisma } from "@/libs/prisma";
import type { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { CreateUserPersistenceInput } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { DomainUserRole, UserFilters } from "@/modules/users/domain/types/UserTypes";

export interface UserQueryFilter {
  readonly search?: string;
  readonly role?: DomainUserRole;
}

export function buildUserQuery(filter: UserQueryFilter = {}): UserQueryFilter {
  return {
    search: filter.search?.trim() || undefined,
    role: filter.role,
  };
}

export const USER_WITH_MOSQUE_INCLUDE = {
  mosque: { select: { name: true } },
} as const satisfies Prisma.UserInclude;

export type UserWithMosqueRow = Prisma.UserGetPayload<{
  include: typeof USER_WITH_MOSQUE_INCLUDE;
}>;

export const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  username: true,
  phone: true,
  role: true,
  status: true,
  mosqueId: true,
  emailVerifiedAt: true,
  lastLoginAt: true,
  createdAt: true,
  mosque: { select: { name: true } },
} as const satisfies Prisma.UserSelect;

export type UserPublicRow = Prisma.UserGetPayload<{
  select: typeof USER_PUBLIC_SELECT;
}>;

export const USER_SESSION_AUTH_SELECT = {
  id: true,
  name: true,
  email: true,
  avatar: true,
  role: true,
  status: true,
  mosqueId: true,
  sessionVersion: true,
} as const satisfies Prisma.UserSelect;

export function buildFindUserSessionAuthArgs(id: string) {
  return {
    where: { id },
    select: USER_SESSION_AUTH_SELECT,
  } satisfies Prisma.UserFindUniqueArgs;
}

export function buildFindUserByIdArgs(id: string) {
  return {
    where: { id },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserFindUniqueArgs;
}

export function buildFindUserByEmailArgs(email: string) {
  const normalized = email.trim();
  return {
    where: { email: { equals: normalized, mode: "insensitive" } },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserFindFirstArgs;
}

export function buildFindUserByUsernameArgs(username: string) {
  const normalized = username.trim();
  return {
    where: { username: { equals: normalized, mode: "insensitive" } },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserFindFirstArgs;
}

export function buildFindUserByEmailOrUsernameArgs(identifier: string) {
  const normalized = identifier.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
  return {
    where: {
      OR: [
        { email: { equals: normalized, mode: "insensitive" } },
        { username: { equals: normalized, mode: "insensitive" } },
      ],
    },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserFindFirstArgs;
}

export function buildFindManyUsersArgs(filters: UserFilters) {
  const search = filters.search?.trim();

  return {
    where: {
      role: filters.role,
      status: filters.status,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { username: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: USER_PUBLIC_SELECT,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.UserFindManyArgs;
}

export function buildUserRoleGroupArgs() {
  return {
    by: ["role" as const],
    _count: { _all: true as const },
  };
}

export function buildCreateUserArgs(input: CreateUserPersistenceInput) {
  return {
    data: {
      name: input.name,
      email: input.email,
      username: input.username,
      phone: input.phone,
      passwordHash: input.passwordHash,
      role: input.role,
      status: input.status,
      mosqueId: input.mosqueId,
      emailVerifiedAt: input.emailVerifiedAt,
    },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserCreateArgs;
}

export function buildUpdateUserArgs(user: UserEntity) {
  return {
    where: { id: user.id },
    data: {
      name: user.name,
      phone: user.phone,
      passwordHash: user.passwordHash,
      role: user.role,
      status: user.status,
      sessionVersion: user.sessionVersion,
      mosqueId: user.mosqueId,
      emailVerifiedAt: user.emailVerifiedAt,
    },
    include: USER_WITH_MOSQUE_INCLUDE,
  } satisfies Prisma.UserUpdateArgs;
}

export function buildDeleteUserArgs(id: string) {
  return {
    where: { id },
  } satisfies Prisma.UserDeleteArgs;
}

export function buildUpdateLastLoginArgs(userId: string, loggedInAt: Date) {
  return {
    where: { id: userId },
    data: { lastLoginAt: loggedInAt },
  } satisfies Prisma.UserUpdateArgs;
}

export function buildRotateSessionOnLoginArgs(userId: string, loggedInAt: Date) {
  return {
    where: { id: userId },
    data: {
      sessionVersion: { increment: 1 },
      lastLoginAt: loggedInAt,
    },
    select: { sessionVersion: true },
  } satisfies Prisma.UserUpdateArgs;
}

export function buildIncrementSessionVersionArgs(userId: string) {
  return {
    where: { id: userId },
    data: {
      sessionVersion: { increment: 1 },
    },
    select: { sessionVersion: true },
  } satisfies Prisma.UserUpdateArgs;
}

export function buildMosqueExistsCountArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
  } satisfies Prisma.MosqueCountArgs;
}
