"use client";

import { Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiRequest } from "@/libs/apiFetch";
import { UserRole } from "@/libs/enums";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { Button } from "@/shared-ui/components/Button";
import Checkbox from "@/shared-ui/components/Checkbox";

interface AppUpdatePopupProps {
  readonly userId: string;
  readonly role: DomainUserRole;
}

const AUTO_DISMISS_MS = 5000;
const TICK_INTERVAL_MS = 100;

function getHideStorageKey(userId: string, version: string): string {
  return `takmir_hide_update_info:${userId}:${version}`;
}

function getSessionSeenKey(userId: string, version: string): string {
  return `takmir_seen_update_info:${userId}:${version}`;
}

function isTargetRole(role: DomainUserRole): boolean {
  return role === UserRole.ADMIN_LTMNU || role === UserRole.PENGURUS_MASJID;
}

export function AppUpdatePopup({ userId, role }: AppUpdatePopupProps) {
  const [note, setNote] = useState<ReleaseNoteDTO | null>(null);
  const [visible, setVisible] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState(AUTO_DISMISS_MS);

  const eligible = isTargetRole(role);

  useEffect(() => {
    if (!eligible || !userId || typeof window === "undefined") return;

    let active = true;

    void apiRequest<ReleaseNoteDTO | null>("/api/release-notes/latest")
      .then((res) => {
        if (!active || !res.ok || !res.data || res.data.highlights.length === 0) {
          return;
        }

        const latest = res.data;
        try {
          if (window.localStorage.getItem(getHideStorageKey(userId, latest.version)) === "true") {
            return;
          }
          const seenKey = getSessionSeenKey(userId, latest.version);
          if (window.sessionStorage.getItem(seenKey) === "true") {
            return;
          }
          window.sessionStorage.setItem(seenKey, "true");
        } catch {
          // Proceed even if storage is blocked
        }

        setNote(latest);
        setDontShowAgain(false);
        setRemainingMs(AUTO_DISMISS_MS);
        setVisible(true);
      })
      .catch(() => {
        // Silent fallback: do not surface error UI on popup fetch failure
      });

    return () => {
      active = false;
    };
  }, [eligible, userId]);

  const handleDismiss = useCallback(() => {
    if (dontShowAgain && note && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(getHideStorageKey(userId, note.version), "true");
      } catch {
        // Ignore storage errors
      }
    }
    setVisible(false);
  }, [dontShowAgain, note, userId]);

  useEffect(() => {
    if (!visible || isPaused) return;

    const timer = window.setInterval(() => {
      setRemainingMs((prev) => {
        const next = prev - TICK_INTERVAL_MS;
        return Math.max(next, 0);
      });
    }, TICK_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [visible, isPaused]);

  useEffect(() => {
    if (visible && remainingMs <= 0) {
      handleDismiss();
    }
  }, [visible, remainingMs, handleDismiss]);

  if (!eligible || !visible || !note || typeof document === "undefined") {
    return null;
  }

  const progressPercent = Math.max(0, Math.min(100, (remainingMs / AUTO_DISMISS_MS) * 100));
  const secondsLeft = Math.ceil(remainingMs / 1000);

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: backdrop dismisses update popup
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleDismiss();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs print:hidden"
    >
      <aside
        aria-label="Informasi pembaruan aplikasi"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        className="relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-emerald-200/90 bg-white shadow-2xl"
      >
        <div className="h-1 w-full bg-emerald-100" aria-hidden="true">
          <div
            className="h-full bg-emerald-600 transition-[width] duration-100 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    Versi v{note.version}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {isPaused ? "Timer dijeda" : `Tutup otomatis ${secondsLeft}d`}
                  </span>
                </div>
                <h2 className="mt-1 text-sm font-bold text-slate-900">{note.title}</h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Tutup informasi pembaruan"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <ul className="mt-2.5 space-y-1.5 pl-1 text-xs leading-relaxed text-slate-600">
            {note.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <Checkbox
              label="Jangan tampilkan informasi ini lagi"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
            />

            <Button
              type="button"
              size="sm"
              variant="outline"
              color="secondary"
              onClick={handleDismiss}
            >
              Tutup
            </Button>
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
