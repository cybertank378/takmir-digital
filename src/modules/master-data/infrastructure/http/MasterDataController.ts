import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { ValidationError } from "@/core/errors/ValidationError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { MasterDataService } from "@/modules/master-data/application/services/MasterDataService";
import type {
  CreateMasterDataInputMap,
  UpdateMasterDataInputMap,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import { isMasterDataEntity } from "@/modules/master-data/domain/types/MasterDataTypes";
import {
  createSchemasByEntity,
  listMasterDataQuerySchema,
  updateSchemasByEntity,
} from "@/modules/master-data/infrastructure/validators/masterData.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class MasterDataController {
  constructor(private readonly service: MasterDataService) {}

  async list(request: Request, actor: AuthenticatedActor | null, rawEntity: string) {
    if (!isMasterDataEntity(rawEntity)) {
      return resultToHttpResponse(
        err(
          new ValidationError(
            "Entitas master data tidak valid. Gunakan: regions, facility-masters, activity-indicators, atau references.",
          ),
        ),
      );
    }

    const url = new URL(request.url);
    const rawQuery = Object.fromEntries(url.searchParams.entries());
    const parsed = listMasterDataQuerySchema.safeParse(rawQuery);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.service.list(actor, rawEntity, parsed.data);
    return resultToHttpResponse(result, 200);
  }

  async getById(actor: AuthenticatedActor | null, rawEntity: string, id: string) {
    if (!isMasterDataEntity(rawEntity)) {
      return resultToHttpResponse(err(new ValidationError("Entitas master data tidak valid.")));
    }

    const result = await this.service.getById(actor, rawEntity, id);
    return resultToHttpResponse(result, 200);
  }

  async create(request: Request, actor: AuthenticatedActor | null, rawEntity: string) {
    if (!isMasterDataEntity(rawEntity)) {
      return resultToHttpResponse(err(new ValidationError("Entitas master data tidak valid.")));
    }

    const body: unknown = await request.json().catch(() => null);
    const schema = createSchemasByEntity[rawEntity];
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.service.create(
      actor,
      rawEntity,
      parsed.data as CreateMasterDataInputMap[typeof rawEntity],
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 201);
  }

  async update(request: Request, actor: AuthenticatedActor | null, rawEntity: string, id: string) {
    if (!isMasterDataEntity(rawEntity)) {
      return resultToHttpResponse(err(new ValidationError("Entitas master data tidak valid.")));
    }

    const body: unknown = await request.json().catch(() => null);
    const schema = updateSchemasByEntity[rawEntity];
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.service.update(
      actor,
      rawEntity,
      id,
      parsed.data as UpdateMasterDataInputMap[typeof rawEntity],
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }

  async remove(request: Request, actor: AuthenticatedActor | null, rawEntity: string, id: string) {
    if (!isMasterDataEntity(rawEntity)) {
      return resultToHttpResponse(err(new ValidationError("Entitas master data tidak valid.")));
    }

    const result = await this.service.deactivate(actor, rawEntity, id, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }
}
