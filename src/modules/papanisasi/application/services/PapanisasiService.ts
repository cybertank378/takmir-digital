import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { CreatePapanisasiUseCase } from "@/modules/papanisasi/application/usecases/CreatePapanisasiUseCase";
import type { GetPapanisasiByIdUseCase } from "@/modules/papanisasi/application/usecases/GetPapanisasiByIdUseCase";
import type {
  DownloadedPapanisasiPhoto,
  GetPapanisasiPhotoUseCase,
} from "@/modules/papanisasi/application/usecases/GetPapanisasiPhotoUseCase";
import type { PaginatePapanisasisUseCase } from "@/modules/papanisasi/application/usecases/PaginatePapanisasisUseCase";
import type { ReviewPapanisasiUseCase } from "@/modules/papanisasi/application/usecases/ReviewPapanisasiUseCase";
import type {
  PaginatePapanisasisRequestDTO,
  ReviewPapanisasiRequestDTO,
  SubmitPapanisasiRequestDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type {
  PaginatedPapanisasisResponseDTO,
  PapanisasiResponseDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export class PapanisasiService {
  constructor(
    private readonly createUseCase: CreatePapanisasiUseCase,
    private readonly paginateUseCase: PaginatePapanisasisUseCase,
    private readonly getByIdUseCase: GetPapanisasiByIdUseCase,
    private readonly reviewUseCase: ReviewPapanisasiUseCase,
    private readonly getPhotoUseCase: GetPapanisasiPhotoUseCase,
  ) {}

  submitRequest(
    actor: PapanisasiActor,
    dto: SubmitPapanisasiRequestDTO,
    meta?: RequestMetadata,
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    return this.createUseCase.execute(actor, dto, meta);
  }

  listRequests(
    actor: PapanisasiActor,
    dto: PaginatePapanisasisRequestDTO,
  ): Promise<Result<PaginatedPapanisasisResponseDTO, DomainError>> {
    return this.paginateUseCase.execute(actor, dto);
  }

  getRequestDetail(
    actor: PapanisasiActor,
    id: string,
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    return this.getByIdUseCase.execute(actor, id);
  }

  reviewRequest(
    actor: PapanisasiActor,
    dto: ReviewPapanisasiRequestDTO,
    meta?: RequestMetadata,
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    return this.reviewUseCase.execute(actor, dto, meta);
  }

  getPhotoBinary(
    actor: PapanisasiActor,
    photoId: string,
  ): Promise<Result<DownloadedPapanisasiPhoto, DomainError>> {
    return this.getPhotoUseCase.execute(actor, photoId);
  }
}
