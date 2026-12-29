import {
  createReleaseNoteController,
  resolveReleaseNoteActor,
} from "@/app/api/release-notes/_factory";

export async function GET() {
  const actor = await resolveReleaseNoteActor();
  return createReleaseNoteController().list(actor);
}

export async function POST(request: Request) {
  const actor = await resolveReleaseNoteActor();
  return createReleaseNoteController().create(request, actor);
}
