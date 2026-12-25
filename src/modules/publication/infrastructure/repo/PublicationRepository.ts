import { prisma } from "@/libs/prisma";
import {
  buildCreatePublicationWithEvidencesArgs,
  buildFindMosquePublicationEligibilityArgs,
  buildFindPublicationByIdArgs,
  buildFindPublicationEvidenceByIdArgs,
  buildHasPendingPublicationRequestArgs,
  buildMarkMosquePublicationPendingArgs,
  buildPaginatePublicationArgs,
  buildReviewPublicationUpdateArgs,
  buildSyncMosquePublicationDecisionArgs,
  type NormalizedPublicationQuery,
} from "@/modules/publication/domain/builders/PublicationQueryBuilder";
import type {
  CreatePublicationPersistenceInput,
  MosquePublicationEligibility,
  PublicationRepositoryPort,
  ReviewPublicationPersistenceInput,
} from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import {
  mapPublicationEvidenceRowToRecord,
  mapPublicationRowToRecord,
} from "@/modules/publication/domain/mappers/PublicationMapper";
import type {
  PublicationEvidenceRecord,
  PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

export class PublicationRepository implements PublicationRepositoryPort {
  async findMosqueEligibility(mosqueId: string): Promise<MosquePublicationEligibility | null> {
    const mosque = await prisma.mosque.findUnique(
      buildFindMosquePublicationEligibilityArgs(mosqueId),
    );

    if (!mosque) {
      return null;
    }

    return {
      id: mosque.id,
      verificationStatus: mosque.verificationStatus,
      publicationStatus: mosque.publicationStatus,
    };
  }

  async hasPendingRequestForMosque(mosqueId: string): Promise<boolean> {
    const count = await prisma.publicationRequest.count(
      buildHasPendingPublicationRequestArgs(mosqueId),
    );
    return count > 0;
  }

  async createWithEvidences(
    input: CreatePublicationPersistenceInput,
  ): Promise<PublicationRequestRecord> {
    const row = await prisma.$transaction(async (tx) => {
      const created = await tx.publicationRequest.create(
        buildCreatePublicationWithEvidencesArgs(input),
      );

      await tx.mosque.update(buildMarkMosquePublicationPendingArgs(input.mosqueId));

      return created;
    });

    return mapPublicationRowToRecord(row);
  }

  async findById(id: string): Promise<PublicationRequestRecord | null> {
    const row = await prisma.publicationRequest.findUnique(buildFindPublicationByIdArgs(id));

    return row ? mapPublicationRowToRecord(row) : null;
  }

  async paginate(
    query: NormalizedPublicationQuery,
  ): Promise<{ readonly items: readonly PublicationRequestRecord[]; readonly total: number }> {
    const { findManyArgs, countArgs } = buildPaginatePublicationArgs(query);

    const [rows, total] = await Promise.all([
      prisma.publicationRequest.findMany(findManyArgs),
      prisma.publicationRequest.count(countArgs),
    ]);

    return {
      items: rows.map(mapPublicationRowToRecord),
      total,
    };
  }

  async reviewAndSyncMosque(
    input: ReviewPublicationPersistenceInput,
  ): Promise<PublicationRequestRecord> {
    const row = await prisma.$transaction(async (tx) => {
      const updated = await tx.publicationRequest.update(buildReviewPublicationUpdateArgs(input));

      await tx.mosque.update(buildSyncMosquePublicationDecisionArgs(input));

      return updated;
    });

    return mapPublicationRowToRecord(row);
  }

  async findEvidenceById(id: string): Promise<PublicationEvidenceRecord | null> {
    const evidence = await prisma.publicationEvidence.findUnique(
      buildFindPublicationEvidenceByIdArgs(id),
    );

    return evidence ? mapPublicationEvidenceRowToRecord(evidence) : null;
  }
}
