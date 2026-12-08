import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type {
  DomainDocumentCategory,
  MosqueDocumentDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { detectMagicFileType } from "@/modules/mosques/domain/utils/fileMagicBytes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

const PDF_ALLOWED_CATEGORIES: readonly DomainDocumentCategory[] = [
  "SK_PENGURUS",
  "LEGALITAS",
  "LAINNYA",
];

const PUBLIC_IMAGE_CATEGORIES: readonly DomainDocumentCategory[] = ["FOTO_UTAMA", "LOGO_MASJID"];

export interface UploadMosqueDocumentInput {
  readonly mosqueId: string;
  readonly category: DomainDocumentCategory;
  readonly fileName: string;
  readonly bytes: Uint8Array;
}

export class UploadMosqueDocumentUseCase {
  constructor(
    private readonly mosqueRepo: MosqueRepositoryPort,
    private readonly fileStorage: FileStorageInterface,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: UploadMosqueDocumentInput,
    meta: RequestMetadata,
  ): Promise<Result<MosqueDocumentDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) {
      return err(ownershipCheck.error);
    }

    const mosque = await this.mosqueRepo.findById(input.mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const detected = detectMagicFileType(input.bytes);
    if (!detected) {
      return err(
        new ValidationError(
          "Format file tidak diizinkan atau magic bytes tidak valid. Gunakan JPG, PNG, WebP, atau PDF.",
          { file: ["Format file tidak valid"] },
        ),
      );
    }

    const isPdf = detected.mimeType === "application/pdf";
    if (isPdf && !PDF_ALLOWED_CATEGORIES.includes(input.category)) {
      return err(
        new ValidationError(
          "Kategori dokumentasi foto hanya menerima file gambar (JPG, PNG, WebP).",
          { file: ["File PDF tidak diizinkan untuk kategori foto"] },
        ),
      );
    }

    const maxAllowedBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
    if (input.bytes.byteLength === 0 || input.bytes.byteLength > maxAllowedBytes) {
      const limitLabel = isPdf ? "10 MB" : "5 MB";
      return err(
        new ValidationError(`Ukuran file melebihi batas maksimal ${limitLabel}.`, {
          file: [`Ukuran file maksimal ${limitLabel}`],
        }),
      );
    }

    const safeLtmnuCode = mosque.ltmnuCode.replace(/[^a-zA-Z0-9._-]/g, "_");
    const stored = await this.fileStorage.save(input.bytes, detected.extension, {
      contentType: detected.mimeType,
      folder: `${safeLtmnuCode}/${input.category.toLowerCase()}`,
    });
    const savedDoc = await this.mosqueRepo.addDocument({
      mosqueId: input.mosqueId,
      category: input.category,
      fileName: input.fileName.slice(0, 255),
      storageKey: stored.storageKey,
      mimeType: detected.mimeType,
      sizeBytes: stored.sizeBytes,
      isPublic: PUBLIC_IMAGE_CATEGORIES.includes(input.category),
    });

    await this.auditLogger.log({
      action: "MOSQUE_DOCUMENT_UPLOADED",
      entityType: "MosqueDocument",
      entityId: savedDoc.id,
      userId: authCheck.value.userId,
      mosqueId: input.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        category: input.category,
        mimeType: detected.mimeType,
        sizeBytes: stored.sizeBytes,
      },
    });

    return ok(savedDoc);
  }
}
