import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";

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
}