"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId } from "react";

export interface ModalDialogProps {
  readonly isOpen: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function ModalDialog({ isOpen, title, onClose, children, footer }: ModalDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172b24]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#e2e8f0] bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
          <h3 id={titleId} className="text-base font-semibold text-[#172b24]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f4f7f5] hover:text-[#172b24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b8c87]"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 text-sm text-[#172b24]">{children}</div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#e2e8f0] bg-[#f4f7f5]/60 px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
