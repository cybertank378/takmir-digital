import clsx from "clsx";
import type React from "react";

interface Props {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  elevated?: boolean;
  className?: string;
}

export function Card({
  children,
  title,
  subtitle,
  headerAction,
  footer,
  elevated = false,
  className,
}: Props) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-slate-100 bg-white p-6",
        elevated ? "shadow-md" : "shadow-sm",
        className,
      )}
    >
      {title || subtitle || headerAction ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h2 className="text-lg font-bold text-[#172b24]">{title}</h2> : null}
            {subtitle ? <p className="mt-0.5 text-sm text-[#64748b]">{subtitle}</p> : null}
          </div>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </div>
      ) : null}
      {children}
      {footer ? <div className="mt-4 border-t border-slate-100 pt-4">{footer}</div> : null}
    </div>
  );
}

export default Card;
