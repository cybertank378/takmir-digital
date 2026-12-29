import type { Prisma } from "@prisma/client";

export const RELEASE_NOTE_SELECT = {
  id: true,
  version: true,
  title: true,
  highlights: true,
  isActive: true,
  publishedAt: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AppReleaseNoteSelect;

export type ReleaseNoteRow = Prisma.AppReleaseNoteGetPayload<{
  select: typeof RELEASE_NOTE_SELECT;
}>;

export function buildLatestActiveReleaseNoteWhere(): Prisma.AppReleaseNoteWhereInput {
  return {
    isActive: true,
  };
}

export function buildReleaseNoteOrderBy(): Prisma.AppReleaseNoteOrderByWithRelationInput[] {
  return [{ publishedAt: "desc" }, { createdAt: "desc" }];
}
