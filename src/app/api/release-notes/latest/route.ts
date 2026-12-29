import {
  createReleaseNoteController,
  resolveReleaseNoteActor,
} from "@/app/api/release-notes/_factory";

export async function GET() {
  const actor = await resolveReleaseNoteActor();
  return createReleaseNoteController().getLatest(actor);
}
