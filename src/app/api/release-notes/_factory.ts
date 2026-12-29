import { CreateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/CreateReleaseNoteUseCase";
import { DeleteReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/DeleteReleaseNoteUseCase";
import { GetLatestReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/GetLatestReleaseNoteUseCase";
import { ListReleaseNotesUseCase } from "@/modules/release-notes/application/usecases/ListReleaseNotesUseCase";
import { UpdateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/UpdateReleaseNoteUseCase";
import { ReleaseNoteController } from "@/modules/release-notes/infrastructure/http/ReleaseNoteController";
import { PrismaReleaseNoteRepository } from "@/modules/release-notes/infrastructure/repo/PrismaReleaseNoteRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";

export function createReleaseNoteController(): ReleaseNoteController {
  const repo = new PrismaReleaseNoteRepository();
  return new ReleaseNoteController(
    new GetLatestReleaseNoteUseCase(repo),
    new ListReleaseNotesUseCase(repo),
    new CreateReleaseNoteUseCase(repo),
    new UpdateReleaseNoteUseCase(repo),
    new DeleteReleaseNoteUseCase(repo),
  );
}

export async function resolveReleaseNoteActor() {
  return getAuthenticatedActor();
}
