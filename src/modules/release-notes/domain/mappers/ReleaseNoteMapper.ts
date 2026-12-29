import type { ReleaseNoteRow } from "@/modules/release-notes/domain/builders/ReleaseNoteQueryBuilder";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";

function extractHighlights(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toReleaseNoteDTO(row: ReleaseNoteRow): ReleaseNoteDTO {
  return {
    id: row.id,
    version: row.version,
    title: row.title,
    highlights: extractHighlights(row.highlights),
    isActive: row.isActive,
    publishedAt: row.publishedAt.toISOString(),
    createdById: row.createdById ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
