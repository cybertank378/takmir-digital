import {
  createReleaseNoteController,
  resolveReleaseNoteActor,
} from "@/app/api/release-notes/_factory";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const [{ id }, actor] = await Promise.all([context.params, resolveReleaseNoteActor()]);
  return createReleaseNoteController().update(request, id, actor);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const [{ id }, actor] = await Promise.all([context.params, resolveReleaseNoteActor()]);
  return createReleaseNoteController().remove(id, actor);
}
