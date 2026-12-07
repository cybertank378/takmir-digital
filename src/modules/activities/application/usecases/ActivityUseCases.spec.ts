import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { GetMosqueActivityAssessmentUseCase } from "@/modules/activities/application/usecases/GetMosqueActivityAssessmentUseCase";
import { SaveActivitySectionUseCase } from "@/modules/activities/application/usecases/SaveActivitySectionUseCase";
import type { ActivityAssessmentRepositoryPort } from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import type { ActivityAnswerDTO } from "@/modules/activities/domain/types/ActivityTypes";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Activities Application Use Cases", () => {
  const setup = () => {
    const store = new Map<string, ActivityAnswerDTO>();
    const auditLogs: AuditLogEntry[] = [];

    const repo: ActivityAssessmentRepositoryPort = {
      async listByMosque(mosqueId) {
        const list: ActivityAnswerDTO[] = [];
        for (const [key, val] of store.entries()) {
          if (key.startsWith(`${mosqueId}:`)) {
            list.push(val);
          }
        }
        return list;
      },
      async upsertMany(mosqueId, records) {
        const now = new Date();
        for (const rec of records) {
          store.set(`${mosqueId}:${rec.questionCode}`, {
            questionCode: rec.questionCode,
            sectionCode: rec.sectionCode,
            answer: rec.answer,
            notes: rec.notes,
            updatedAt: now,
          });
        }
      },
    };

    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };

    const pengurusA: AuthenticatedActor = {
      userId: "u-a",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-a",
      sessionVersion: 1,
      name: "Pengurus A",
      email: "a@masjid.or.id",
    };

    const pengurusB: AuthenticatedActor = {
      userId: "u-b",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-b",
      sessionVersion: 1,
      name: "Pengurus B",
      email: "b@masjid.or.id",
    };

    return {
      auditLogs,
      pengurusA,
      pengurusB,
      getUseCase: new GetMosqueActivityAssessmentUseCase(repo),
      saveUseCase: new SaveActivitySectionUseCase(repo, auditLogger),
    };
  };

  it("rejects invalid questionCode, mismatched sectionCode, and cross-mosque IDOR", async () => {
    // Arrange
    const { saveUseCase, getUseCase, pengurusA, pengurusB } = setup();
    const meta = { ipAddress: null, userAgent: null };

    // Act
    const invalidCode = await saveUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        answers: [{ questionCode: "Z99", answer: true }],
      },
      meta,
    );
    const mismatchedSection = await saveUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        sectionCode: "A",
        answers: [{ questionCode: "B1", answer: true }],
      },
      meta,
    );
    const idor = await saveUseCase.execute(
      pengurusB,
      {
        mosqueId: "mosque-a",
        answers: [{ questionCode: "A1", answer: true }],
      },
      meta,
    );
    const emptyAnswers = await saveUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", answers: [] },
      meta,
    );
    const unauthGet = await getUseCase.execute(null);
    const idorGet = await getUseCase.execute(pengurusB, "mosque-a");

    // Assert
    expect(invalidCode.ok).toBe(false);
    if (!invalidCode.ok) expect(invalidCode.error).toBeInstanceOf(ValidationError);
    expect(mismatchedSection.ok).toBe(false);
    expect(idor.ok).toBe(false);
    if (!idor.ok) expect(idor.error).toBeInstanceOf(ForbiddenError);
    expect(emptyAnswers.ok).toBe(false);
    expect(unauthGet.ok).toBe(false);
    expect(idorGet.ok).toBe(false);
  });

  it("saves Bidang A atomically, updates progress, and records AuditLog", async () => {
    // Arrange
    const { saveUseCase, getUseCase, pengurusA, auditLogs } = setup();
    const meta = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

    // Act
    const saved = await saveUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        sectionCode: "A",
        answers: [
          { questionCode: "A1", answer: true, notes: "Ada SK kepengurusan" },
          { questionCode: "A2", answer: true },
          { questionCode: "A3", answer: false },
        ],
      },
      meta,
    );
    const fetched = await getUseCase.execute(pengurusA);

    // Assert
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.value.progress.answeredCount).toBe(3);
      expect(saved.value.progress.yesCount).toBe(2);
      expect(saved.value.progress.noCount).toBe(1);
      expect(saved.value.progress.sections.find((s) => s.sectionCode === "A")?.isComplete).toBe(
        true,
      );
    }
    expect(fetched.ok).toBe(true);
    expect(auditLogs).toHaveLength(1);
  });
});
