"use client";

import { useCallback, useMemo } from "react";
import { apiRequest } from "@/libs/apiFetch";
import type {
  CreateReleaseNoteInput,
  ReleaseNoteDTO,
  UpdateReleaseNoteInput,
} from "@/modules/release-notes/domain/types/ReleaseNoteTypes";

export function useReleaseNotesApi() {
  const listReleaseNotes = useCallback(async () => {
    return apiRequest<readonly ReleaseNoteDTO[]>("/api/release-notes");
  }, []);

  const createReleaseNote = useCallback(async (input: CreateReleaseNoteInput) => {
    return apiRequest<ReleaseNoteDTO>("/api/release-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  }, []);

  const updateReleaseNote = useCallback(async (id: string, input: UpdateReleaseNoteInput) => {
    return apiRequest<ReleaseNoteDTO>(`/api/release-notes/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  }, []);

  const deleteReleaseNote = useCallback(async (id: string) => {
    return apiRequest<{ readonly deleted: true }>(`/api/release-notes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }, []);

  return useMemo(
    () => ({
      listReleaseNotes,
      createReleaseNote,
      updateReleaseNote,
      deleteReleaseNote,
    }),
    [listReleaseNotes, createReleaseNote, updateReleaseNote, deleteReleaseNote],
  );
}
