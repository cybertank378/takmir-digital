import type { NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { ValidationError } from "@/core/errors/ValidationError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { CreateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/CreateReleaseNoteUseCase";
import type { DeleteReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/DeleteReleaseNoteUseCase";
import type { GetLatestReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/GetLatestReleaseNoteUseCase";
import type { ListReleaseNotesUseCase } from "@/modules/release-notes/application/usecases/ListReleaseNotesUseCase";
import type { UpdateReleaseNoteUseCase } from "@/modules/release-notes/application/usecases/UpdateReleaseNoteUseCase";
import {
  createReleaseNoteSchema,
  releaseNoteIdParamSchema,
  updateReleaseNoteSchema,
} from "@/modules/release-notes/infrastructure/validators/releaseNote.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class ReleaseNoteController {
  constructor(
    private readonly getLatestUseCase: GetLatestReleaseNoteUseCase,
    private readonly listUseCase: ListReleaseNotesUseCase,
    private readonly createUseCase: CreateReleaseNoteUseCase,
    private readonly updateUseCase: UpdateReleaseNoteUseCase,
    private readonly deleteUseCase: DeleteReleaseNoteUseCase,
  ) {}

  async getLatest(actor: AuthenticatedActor | null): Promise<NextResponse> {
    const result = await this.getLatestUseCase.execute(actor);
    return resultToHttpResponse(result, 200);
  }

  async list(actor: AuthenticatedActor | null): Promise<NextResponse> {
    const result = await this.listUseCase.execute(actor);
    return resultToHttpResponse(result, 200);
  }

  async create(request: Request, actor: AuthenticatedActor | null): Promise<NextResponse> {
    try {
      const body: unknown = await request.json();
      const parsed = createReleaseNoteSchema.safeParse(body);
      if (!parsed.success) {
        return resultToHttpResponse(err(handleZodError(parsed.error)));
      }
      const result = await this.createUseCase.execute(actor, parsed.data);
      return resultToHttpResponse(result, 201);
    } catch {
      return resultToHttpResponse(err(new ValidationError("Format body JSON tidak valid")));
    }
  }

  async update(
    request: Request,
    id: string,
    actor: AuthenticatedActor | null,
  ): Promise<NextResponse> {
    const paramParsed = releaseNoteIdParamSchema.safeParse({ id });
    if (!paramParsed.success) {
      return resultToHttpResponse(err(handleZodError(paramParsed.error)));
    }

    try {
      const body: unknown = await request.json();
      const parsed = updateReleaseNoteSchema.safeParse(body);
      if (!parsed.success) {
        return resultToHttpResponse(err(handleZodError(parsed.error)));
      }
      const result = await this.updateUseCase.execute(actor, paramParsed.data.id, parsed.data);
      return resultToHttpResponse(result, 200);
    } catch {
      return resultToHttpResponse(err(new ValidationError("Format body JSON tidak valid")));
    }
  }

  async remove(id: string, actor: AuthenticatedActor | null): Promise<NextResponse> {
    const paramParsed = releaseNoteIdParamSchema.safeParse({ id });
    if (!paramParsed.success) {
      return resultToHttpResponse(err(handleZodError(paramParsed.error)));
    }

    const result = await this.deleteUseCase.execute(actor, paramParsed.data.id);
    return resultToHttpResponse(result, 200);
  }
}
