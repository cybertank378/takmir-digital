"use client";

import { useCallback, useState } from "react";
import { type ApiCallResult, apiRequest } from "@/libs/apiFetch";
import type {
  CreateMasterDataInputMap,
  ListMasterDataQueryDTO,
  UpdateMasterDataInputMap,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type {
  MasterDataDeleteResponseDTO,
  MasterDataListResponseDTO,
} from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type {
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

function buildQueryString(query: ListMasterDataQueryDTO): string {
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.regionType) params.set("regionType", query.regionType);
  if (query.districtCode) params.set("districtCode", query.districtCode);
  if (query.category) params.set("category", query.category);
  if (query.sectionCode) params.set("sectionCode", query.sectionCode);
  if (query.referenceType) params.set("referenceType", query.referenceType);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useMasterDataApi() {
  const [loading, setLoading] = useState(false);

  const list = useCallback(
    async <E extends MasterDataEntity>(
      entity: E,
      query: ListMasterDataQueryDTO = {},
    ): Promise<ApiCallResult<MasterDataListResponseDTO<E>>> => {
      setLoading(true);
      try {
        return await apiRequest<MasterDataListResponseDTO<E>>(
          `/api/master-data/${entity}${buildQueryString(query)}`,
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    async <E extends MasterDataEntity>(
      entity: E,
      payload: CreateMasterDataInputMap[E],
    ): Promise<ApiCallResult<MasterDataItemMap[E]>> => {
      setLoading(true);
      try {
        const res = await apiRequest<MasterDataItemMap[E]>(`/api/master-data/${entity}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          showSuccessToast("Data master berhasil ditambahkan.");
        } else {
          showErrorToast(res.message);
        }
        return res;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const update = useCallback(
    async <E extends MasterDataEntity>(
      entity: E,
      id: string,
      payload: UpdateMasterDataInputMap[E],
    ): Promise<ApiCallResult<MasterDataItemMap[E]>> => {
      setLoading(true);
      try {
        const res = await apiRequest<MasterDataItemMap[E]>(
          `/api/master-data/${entity}/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
        if (res.ok) {
          showSuccessToast("Data master berhasil diperbarui.");
        } else {
          showErrorToast(res.message);
        }
        return res;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const deactivate = useCallback(
    async <E extends MasterDataEntity>(
      entity: E,
      id: string,
    ): Promise<ApiCallResult<MasterDataDeleteResponseDTO>> => {
      setLoading(true);
      try {
        const res = await apiRequest<MasterDataDeleteResponseDTO>(
          `/api/master-data/${entity}/${encodeURIComponent(id)}`,
          { method: "DELETE" },
        );
        if (res.ok) {
          showSuccessToast("Data master berhasil dinonaktifkan.");
        } else {
          showErrorToast(res.message);
        }
        return res;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    list,
    create,
    update,
    deactivate,
  };
}
