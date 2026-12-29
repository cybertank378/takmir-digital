import type {
  CreateReleaseNoteInput,
  ReleaseNoteDTO,
  UpdateReleaseNoteInput,
} from "@/modules/release-notes/domain/types/ReleaseNoteTypes";

export interface ReleaseNoteRepositoryPort {
  findLatestActive(): Promise<ReleaseNoteDTO | null>;
  findAll(): Promise<readonly ReleaseNoteDTO[]>;
  findById(id: string): Promise<ReleaseNoteDTO | null>;
  findByVersion(version: string): Promise<ReleaseNoteDTO | null>;
  create(input: CreateReleaseNoteInput, createdById: string): Promise<ReleaseNoteDTO>;
  update(id: string, input: UpdateReleaseNoteInput): Promise<ReleaseNoteDTO>;
  delete(id: string): Promise<void>;
}
