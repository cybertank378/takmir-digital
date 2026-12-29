import { Prisma } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import {
  buildLatestActiveReleaseNoteWhere,
  buildReleaseNoteOrderBy,
  RELEASE_NOTE_SELECT,
} from "@/modules/release-notes/domain/builders/ReleaseNoteQueryBuilder";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { toReleaseNoteDTO } from "@/modules/release-notes/domain/mappers/ReleaseNoteMapper";
import type {
  CreateReleaseNoteInput,
  ReleaseNoteDTO,
  UpdateReleaseNoteInput,
} from "@/modules/release-notes/domain/types/ReleaseNoteTypes";

function isMissingTableError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
}

export class PrismaReleaseNoteRepository implements ReleaseNoteRepositoryPort {
  async findLatestActive(): Promise<ReleaseNoteDTO | null> {
    if (!prisma.appReleaseNote) {
      return null;
    }
    try {
      const row = await prisma.appReleaseNote.findFirst({
        where: buildLatestActiveReleaseNoteWhere(),
        orderBy: buildReleaseNoteOrderBy(),
        select: RELEASE_NOTE_SELECT,
      });
      return row ? toReleaseNoteDTO(row) : null;
    } catch (error) {
      if (isMissingTableError(error)) {
        return null;
      }
      throw error;
    }
  }

  async findAll(): Promise<readonly ReleaseNoteDTO[]> {
    try {
      const rows = await prisma.appReleaseNote.findMany({
        orderBy: buildReleaseNoteOrderBy(),
        select: RELEASE_NOTE_SELECT,
      });
      return rows.map(toReleaseNoteDTO);
    } catch (error) {
      if (isMissingTableError(error)) {
        return [];
      }
      throw error;
    }
  }

  async findById(id: string): Promise<ReleaseNoteDTO | null> {
    const row = await prisma.appReleaseNote.findUnique({
      where: { id },
      select: RELEASE_NOTE_SELECT,
    });
    return row ? toReleaseNoteDTO(row) : null;
  }

  async findByVersion(version: string): Promise<ReleaseNoteDTO | null> {
    const row = await prisma.appReleaseNote.findUnique({
      where: { version },
      select: RELEASE_NOTE_SELECT,
    });
    return row ? toReleaseNoteDTO(row) : null;
  }

  async create(input: CreateReleaseNoteInput, createdById: string): Promise<ReleaseNoteDTO> {
    const row = await prisma.appReleaseNote.create({
      data: {
        version: input.version,
        title: input.title,
        highlights: [...input.highlights],
        isActive: input.isActive ?? true,
        publishedAt: input.publishedAt ?? new Date(),
        createdById,
      },
      select: RELEASE_NOTE_SELECT,
    });
    return toReleaseNoteDTO(row);
  }

  async update(id: string, input: UpdateReleaseNoteInput): Promise<ReleaseNoteDTO> {
    const row = await prisma.appReleaseNote.update({
      where: { id },
      data: {
        ...(input.version !== undefined ? { version: input.version } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.highlights !== undefined ? { highlights: [...input.highlights] } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.publishedAt !== undefined ? { publishedAt: input.publishedAt } : {}),
      },
      select: RELEASE_NOTE_SELECT,
    });
    return toReleaseNoteDTO(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.appReleaseNote.delete({
      where: { id },
    });
  }
}
