import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { assertCanViewPapanisasiPhoto } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export interface DownloadedPapanisasiPhoto {
  readonly bytes: Uint8Array;
  readonly mimeType: string;
  readonly safeFileName: string;
}

export class GetPapanisasiPhotoUseCase {
  constructor(
    private readonly repository: PapanisasiRepositoryPort,
    private readonly fileStorage: FileStorageInterface,
  ) {}

  async execute(
    actor: PapanisasiActor,
    photoId: string,
  ): Promise<Result<DownloadedPapanisasiPhoto, DomainError>> {
    const photo = await this.repository.findPhotoById(photoId);
    if (!photo) {
      return err(new DomainError("NOT_FOUND", "Foto posisi plang tidak ditemukan.", 404));
    }

    const authResult = assertCanViewPapanisasiPhoto(actor, photo.mosqueId);
    if (!authResult.ok) return authResult;

    const bytes = await this.fileStorage.read(photo.storageKey);
    if (!bytes) {
      return err(new DomainError("NOT_FOUND", "Berkas foto tidak ditemukan di penyimpanan.", 404));
    }

    return ok({
      bytes,
      mimeType: photo.mimeType,
      safeFileName: photo.fileName.replace(/[^\w.-]/g, "_"),
    });
  }
}
