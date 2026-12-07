import type { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type {
  AddTakmirNuAmanahInput,
  TakmirDTO,
  TakmirNuAmanahDTO,
  UpsertTakmirInput,
} from "@/modules/takmirs/domain/types/TakmirTypes";

export interface TakmirRepositoryPort {
  listByMosque(mosqueId: string): Promise<readonly TakmirDTO[]>;
  findById(takmirId: string): Promise<TakmirEntity | null>;
  upsertWithPosition(input: UpsertTakmirInput): Promise<TakmirDTO>;
  updatePositionStatus(
    takmirId: string,
    mosqueId: string,
    isActive: boolean,
  ): Promise<TakmirDTO | null>;
  softDelete(takmirId: string, mosqueId: string, deletedAt: Date): Promise<void>;
  listNuAmanahsByMosque(mosqueId: string): Promise<readonly TakmirNuAmanahDTO[]>;
  addNuAmanah(input: AddTakmirNuAmanahInput): Promise<TakmirNuAmanahDTO>;
  findNuAmanahById(
    amanahId: string,
  ): Promise<{ readonly id: string; readonly mosqueId: string } | null>;
  deleteNuAmanah(amanahId: string): Promise<void>;
}
