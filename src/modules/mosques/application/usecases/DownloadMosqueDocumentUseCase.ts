import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export interface DownloadedDocumentDTO {
  readonly bytes: Uint8Array;
  readonly mimeType: string;
  readonly safeFileName: string;
}

export class DownloadMosqueDocumentUseCase {
  constructor(
    private readonly mosqueRepo: MosqueRepositoryPort,
    private readonly fileStorage: FileStorageInterface,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    documentId: string,
  ): Promise<Result<DownloadedDocumentDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const doc = await this.mosqueRepo.findDocumentById(documentId);
    if (!doc) {
      return err(new NotFoundError("Dokumen tidak ditemukan."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, doc.mosqueId);
    if (!ownershipCheck.ok) {
      return err(ownershipCheck.error);
    }

    const bytes = await this.fileStorage.read(doc.storageKey);
    if (!bytes) {
      return err(new NotFoundError("Berkas tidak ditemukan di penyimpanan."));
    }

    return ok({
      bytes,
      mimeType: doc.mimeType,
      safeFileName: doc.fileName.replace(/[^\w.-]/g, "_"),
    });
  }
}
