"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildDraftKey,
  type DraftRecord,
  deleteDraft,
  getDraft,
  sanitizeDraftValue,
  setDraft,
} from "@/libs/draftStorage";
import { useDraftSession } from "@/shared-ui/providers/DraftSessionContext";

export type FormDraftStatus = "idle" | "saving" | "saved" | "offline-saved" | "offline-restored";

export interface UseFormDraftOptions<T> {
  readonly formKey: string;
  readonly values: T;
  readonly initialValues: T;
  readonly onRestore: (values: T) => void;
  readonly version?: number;
  readonly userId?: string | null;
  readonly mosqueId?: string | null;
  readonly serverUpdatedAt?: Date | string | number | null;
  readonly serverLoadFailed?: boolean;
  readonly enabled?: boolean;
  readonly debounceMs?: number;
}

export interface UseFormDraftResult<T> {
  readonly draftKey: string | null;
  readonly status: FormDraftStatus;
  readonly lastSavedAt: number | null;
  readonly isOffline: boolean;
  readonly pendingDraft: DraftRecord<T> | null;
  readonly restoreDraft: () => void;
  readonly discardDraft: () => Promise<void>;
  readonly clearDraft: () => Promise<void>;
  readonly flushDraft: () => Promise<void>;
}

function toTimestamp(value: Date | string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function useFormDraft<T>({
  formKey,
  values,
  initialValues,
  onRestore,
  version = 1,
  userId: userIdOverride,
  mosqueId: mosqueIdOverride,
  serverUpdatedAt,
  serverLoadFailed = false,
  enabled = true,
  debounceMs = 600,
}: UseFormDraftOptions<T>): UseFormDraftResult<T> {
  const session = useDraftSession();
  const resolvedUserId = userIdOverride !== undefined ? userIdOverride : session.userId;
  const resolvedMosqueId = mosqueIdOverride !== undefined ? mosqueIdOverride : session.mosqueId;

  const draftKey = useMemo(() => {
    if (!enabled || !resolvedUserId) return null;
    return buildDraftKey(resolvedUserId, resolvedMosqueId, formKey);
  }, [enabled, resolvedUserId, resolvedMosqueId, formKey]);

  const [status, setStatus] = useState<FormDraftStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [pendingDraft, setPendingDraft] = useState<DraftRecord<T> | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const onRestoreRef = useRef(onRestore);
  onRestoreRef.current = onRestore;

  const initialSerialized = useMemo(
    () => JSON.stringify(sanitizeDraftValue(initialValues)),
    [initialValues],
  );
  const currentSerialized = useMemo(() => JSON.stringify(sanitizeDraftValue(values)), [values]);
  const isDirty = currentSerialized !== initialSerialized;
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const suppressNextSaveRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncOnlineState = () => {
      setIsOffline(!navigator.onLine);
    };

    syncOnlineState();
    window.addEventListener("online", syncOnlineState);
    window.addEventListener("offline", syncOnlineState);
    return () => {
      window.removeEventListener("online", syncOnlineState);
      window.removeEventListener("offline", syncOnlineState);
    };
  }, []);

  const persistNow = useCallback(async () => {
    if (!draftKey || !isDirtyRef.current) return;

    setStatus("saving");
    const saved = await setDraft(draftKey, valuesRef.current, version);
    if (saved) {
      setLastSavedAt(saved.updatedAt);
      const offlineNow = typeof navigator !== "undefined" ? !navigator.onLine : false;
      setStatus(offlineNow ? "offline-saved" : "saved");
    }
  }, [draftKey, version]);

  useEffect(() => {
    if (!draftKey) {
      setPendingDraft(null);
      setStatus("idle");
      setLastSavedAt(null);
      loadedKeyRef.current = null;
      return;
    }

    if (loadedKeyRef.current === draftKey) return;
    loadedKeyRef.current = draftKey;

    let active = true;
    setPendingDraft(null);
    setStatus("idle");
    setLastSavedAt(null);

    void getDraft<T>(draftKey).then((record) => {
      if (!active || !record) return;
      if (record.version !== version) return;

      const draftSerialized = JSON.stringify(sanitizeDraftValue(record.values));
      if (draftSerialized === initialSerialized) {
        void deleteDraft(draftKey);
        return;
      }

      if (serverLoadFailed) {
        suppressNextSaveRef.current = true;
        onRestoreRef.current(record.values);
        setLastSavedAt(record.updatedAt);
        setStatus("offline-restored");
        return;
      }

      const serverTs = toTimestamp(serverUpdatedAt);
      if (serverTs !== null && record.updatedAt < serverTs) {
        void deleteDraft(draftKey);
        return;
      }

      setPendingDraft(record);
    });

    return () => {
      active = false;
    };
  }, [draftKey, version, initialSerialized, serverLoadFailed, serverUpdatedAt]);

  useEffect(() => {
    void currentSerialized;
    if (!draftKey) return;

    if (suppressNextSaveRef.current) {
      suppressNextSaveRef.current = false;
      return;
    }

    if (!isDirty) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void persistNow();
    }, debounceMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [draftKey, currentSerialized, isDirty, debounceMs, persistNow]);

  useEffect(() => {
    if (!draftKey || typeof document === "undefined" || typeof window === "undefined") {
      return;
    }

    const flushSync = () => {
      if (!isDirtyRef.current) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      void setDraft(draftKey, valuesRef.current, version);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushSync();
      }
    };

    const handleBeforeUnload = () => {
      flushSync();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [draftKey, version]);

  const restoreDraft = useCallback(() => {
    if (!pendingDraft) return;
    suppressNextSaveRef.current = true;
    onRestoreRef.current(pendingDraft.values);
    setLastSavedAt(pendingDraft.updatedAt);
    setPendingDraft(null);
    const offlineNow = typeof navigator !== "undefined" ? !navigator.onLine : false;
    setStatus(offlineNow ? "offline-saved" : "saved");
  }, [pendingDraft]);

  const discardDraft = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPendingDraft(null);
    setStatus("idle");
    setLastSavedAt(null);
    if (draftKey) {
      await deleteDraft(draftKey);
    }
  }, [draftKey]);

  const clearDraft = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    suppressNextSaveRef.current = true;
    setPendingDraft(null);
    setStatus("idle");
    setLastSavedAt(null);
    if (draftKey) {
      await deleteDraft(draftKey);
    }
  }, [draftKey]);

  return {
    draftKey,
    status,
    lastSavedAt,
    isOffline,
    pendingDraft,
    restoreDraft,
    discardDraft,
    clearDraft,
    flushDraft: persistNow,
  };
}
