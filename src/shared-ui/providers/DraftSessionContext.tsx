"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

export interface DraftSessionContextValue {
  readonly userId: string | null;
  readonly mosqueId: string | null;
}

const DraftSessionContext = createContext<DraftSessionContextValue>({
  userId: null,
  mosqueId: null,
});

interface DraftSessionProviderProps {
  readonly userId: string | null;
  readonly mosqueId: string | null;
  readonly children: ReactNode;
}

export function DraftSessionProvider({ userId, mosqueId, children }: DraftSessionProviderProps) {
  const value = useMemo<DraftSessionContextValue>(() => ({ userId, mosqueId }), [userId, mosqueId]);

  return <DraftSessionContext.Provider value={value}>{children}</DraftSessionContext.Provider>;
}

export function useDraftSession(): DraftSessionContextValue {
  return useContext(DraftSessionContext);
}
