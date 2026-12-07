import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { findActivityQuestion } from "@/modules/activities/domain/constants/activityCatalog";
import type {
  ActivityAssessmentRepositoryPort,
  UpsertActivityAnswerRecord,
} from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type {
  MosqueActivityAssessmentDTO,
  SaveActivitySectionInput,
} from "@/modules/activities/domain/types/ActivityTypes";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class SaveActivitySectionUseCase {
  constructor(
    private readonly repo: ActivityAssessmentRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: SaveActivitySectionInput,
    meta: RequestMetadata,
  ): Promise<Result<MosqueActivityAssessmentDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    if (input.answers.length === 0) {
      return err(
        new ValidationError("Minimal satu jawaban indikator harus dikirim.", {
          answers: ["Pilih jawaban Ya atau Tidak terlebih dahulu"],
        }),
      );
    }

    const records: UpsertActivityAnswerRecord[] = [];
    for (const item of input.answers) {
      const question = findActivityQuestion(item.questionCode);
      if (!question) {
        return err(
          new ValidationError(
            `Kode indikator "${item.questionCode}" tidak terdaftar di katalog 28 indikator.`,
            { answers: [`Kode pertanyaan tidak valid: ${item.questionCode}`] },
          ),
        );
      }

      if (input.sectionCode && question.sectionCode !== input.sectionCode) {
        return err(
          new ValidationError(
            `Indikator "${item.questionCode}" bukan bagian dari Bidang ${input.sectionCode}.`,
            { answers: [`Indikator tidak sesuai bidang ${input.sectionCode}`] },
          ),
        );
      }

      records.push({
        sectionCode: question.sectionCode,
        questionCode: question.questionCode,
        answer: item.answer,
        notes: item.notes?.trim() || null,
      });
    }

    await this.repo.upsertMany(input.mosqueId, records);

    const updatedAnswers = await this.repo.listByMosque(input.mosqueId);

    await this.auditLogger.log({
      action: "ACTIVITY_ASSESSMENT_SAVED",
      entityType: "MosqueActivityAssessment",
      userId: authCheck.value.userId,
      mosqueId: input.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        sectionCode: input.sectionCode ?? "ALL",
        updatedCount: records.length,
      },
    });

    return ok({
      mosqueId: input.mosqueId,
      answers: updatedAnswers,
      progress: calculateActivityProgress(updatedAnswers),
    });
  }
}
