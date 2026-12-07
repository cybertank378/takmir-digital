"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useState } from "react";

export type ToastVariant = "success" | "error" | "info";

interface ToastProps {
  readonly message: string | null;
  readonly variant?: ToastVariant;
  readonly onClose?: () => void;
  readonly durationMs?: number;
}

interface ToastEventItem {
  readonly id: number;
  readonly message: string;
  readonly variant: ToastVariant;
}

type ToastListener = (item: ToastEventItem) => void;

const toastListeners = new Set<ToastListener>();
let nextToastId = 1;

function emitToast(variant: ToastVariant, message: string): void {
  if (!message.trim()) {
    return;
  }
  const item: ToastEventItem = {
    id: nextToastId++,
    message,
    variant,
  };
  for (const listener of toastListeners) {
    listener(item);
  }
}

export function showSuccessToast(message: string): void {
  emitToast("success", message);
}

export function showErrorToast(message: string): void {
  emitToast("error", message);
}

export function showInfoToast(message: string): void {
  emitToast("info", message);
}

const VARIANT_STYLES: Readonly<Record<ToastVariant, string>> = {
  success: "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]",
  error: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
  info: "border-[#0b8c87]/30 bg-[#f0fdfa] text-[#115e59]",
};

export function Toast({ message, variant = "success", onClose, durationMs = 5000 }: ToastProps) {
  useEffect(() => {
    if (!message || !onClose || durationMs <= 0) {
      return;
    }
    const timer = setTimeout(() => {
      onClose();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [message, onClose, durationMs]);

  if (!message) {
    return null;
  }

  const Icon = variant === "error" ? AlertCircle : variant === "info" ? Info : CheckCircle2;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-xs ${VARIANT_STYLES[variant]}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="break-words">{message}</span>
      </div>

      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function ToastViewport() {
  const [items, setItems] = useState<readonly ToastEventItem[]>([]);

  useEffect(() => {
    const listener: ToastListener = (item) => {
      setItems((prev) => [...prev.slice(-3), item]);
    };
    toastListeners.add(listener);
    return () => {
      toastListeners.delete(listener);
    };
  }, []);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Notifikasi sistem"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => (
        <div key={item.id} className="pointer-events-auto shadow-lg">
          <Toast
            message={item.message}
            variant={item.variant}
            durationMs={4500}
            onClose={() => setItems((prev) => prev.filter((t) => t.id !== item.id))}
          />
        </div>
      ))}
    </section>
  );
}
