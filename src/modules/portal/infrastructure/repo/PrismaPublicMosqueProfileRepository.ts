import { prisma } from "@/libs/prisma";
import {
  buildFindPublishedDocumentByIdArgs,
  buildFindPublishedMosqueByCodeArgs,
} from "@/modules/portal/domain/builders/PublicMosqueProfileQueryBuilder";
import type {
  PublicDocumentRecord,
  PublicMosqueProfileRepositoryPort,
} from "@/modules/portal/domain/interfaces/PublicMosqueProfileRepositoryPort";
import {
  mapPublicDocumentRowToRecord,
  mapPublicMosqueProfileRowToRawRecord,
} from "@/modules/portal/domain/mappers/PublicMosqueProfileMapper";
import type { PublicMosqueRawRecord } from "@/modules/portal/domain/types/PublicMosqueProfileTypes";

export class PrismaPublicMosqueProfileRepository implements PublicMosqueProfileRepositoryPort {
  async findPublishedByCode(ltmnuCode: string): Promise<PublicMosqueRawRecord | null> {
    const row = await prisma.mosque.findFirst(buildFindPublishedMosqueByCodeArgs(ltmnuCode));
    return row ? mapPublicMosqueProfileRowToRawRecord(row) : null;
  }

  async findPublishedDocumentById(id: string): Promise<PublicDocumentRecord | null> {
    const doc = await prisma.mosqueDocument.findFirst(buildFindPublishedDocumentByIdArgs(id));
    return doc ? mapPublicDocumentRowToRecord(doc) : null;
  }
}
