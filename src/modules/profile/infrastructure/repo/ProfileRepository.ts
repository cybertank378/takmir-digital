import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import { prisma } from "@/libs/prisma";
import { ProfileQueryBuilder } from "@/modules/profile/domain/builders/ProfileQueryBuilder";
import type { ProfileEntity } from "@/modules/profile/domain/entities/ProfileEntity";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import {
    ProfileMapper,
    type ProfileRecord,
} from "@/modules/profile/domain/mappers/ProfileMapper";
import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

type PrismaClientInstance = typeof prisma;

export class ProfileRepository implements ProfileRepositoryPort {
    constructor(private readonly db: PrismaClientInstance = prisma) { }

    public async findById(id: string, include?: ProfileInclude): Promise<ProfileEntity | null> {
        const record = await this.db.user.findUnique({
            where: { id },
            include: include?.mosque ? { mosque: true } : undefined,
        });

        return record ? ProfileMapper.toDomain(record as unknown as ProfileRecord) : null;
    }

    public async paginate(params: {
        readonly page: number;
        readonly limit: number;
        readonly filter?: ProfileFilter;
        readonly include?: ProfileInclude;
    }): Promise<PaginatedResultDTO<ProfileEntity>> {
        const query = new ProfileQueryBuilder()
            .withFilter(params.filter)
            .withPagination(params.page, params.limit)
            .build();

        const [records, total] = await Promise.all([
            this.db.user.findMany({
                where: query.where as never,
                include: params.include?.mosque ? { mosque: true } : undefined,
                take: query.take,
                skip: query.skip,
                orderBy: { createdAt: "desc" },
            }),
            this.db.user.count({ where: query.where as never }),
        ]);

        const totalPages = Math.max(1, Math.ceil(total / query.take));

        return {
            items: records.map((r) => ProfileMapper.toDomain(r as unknown as ProfileRecord)),
            page: params.page,
            limit: query.take,
            total,
            totalPages,
        };
    }

    public async create(entity: ProfileEntity): Promise<ProfileEntity> {
        const emailPrefix = entity.email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "_") || "user";
        const resolvedUsername =
            entity.username?.trim() || `${emailPrefix}_${entity.userId.slice(0, 6)}`;

        const record = await this.db.user.create({
            data: {
                id: entity.userId,
                name: entity.name,
                email: entity.email,
                username: resolvedUsername,
                phone: entity.phone,
                avatar: entity.avatar,
                passwordHash: "",
                role: entity.role as never,
                status: (entity.status as never) || "AKTIF",
                mosqueId: entity.mosqueId,
            },
        });

        return ProfileMapper.toDomain(record as unknown as ProfileRecord);
    }

    public async update(entity: ProfileEntity): Promise<ProfileEntity> {
        // Role dan username tidak disertakan pada payload update profil pengguna.
        const record = await this.db.user.update({
            where: { id: entity.userId },
            data: {
                name: entity.name,
                email: entity.email,
                phone: entity.phone,
                avatar: entity.avatar,
                updatedAt: entity.metadata.updatedAt,
            },
        });

        return ProfileMapper.toDomain(record as unknown as ProfileRecord);
    }

    public async softDelete(id: string): Promise<void> {
        await this.db.user.update({
            where: { id },
            data: { status: "NONAKTIF" as never },
        });
    }

    public async restore(id: string): Promise<ProfileEntity> {
        const record = await this.db.user.update({
            where: { id },
            data: { status: "AKTIF" as never },
        });

        return ProfileMapper.toDomain(record as unknown as ProfileRecord);
    }
}