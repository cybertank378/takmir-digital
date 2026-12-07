import type { ReactNode } from "react";

export interface CardProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly headerAction?: ReactNode;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
  readonly elevated?: boolean;
}

export function Card({
  title,
  subtitle,
  headerAction,
  footer,
  children,
  className = "",
  elevated = false,
}: CardProps) {
  const hasHeader = Boolean(title || subtitle || headerAction);

  return (
    <section
      className={`rounded-xl border border-[#e2e8f0] bg-white transition-colors ${
        elevated ? "shadow-sm" : ""
      } ${className}`.trim()}
    >
      {hasHeader ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2e8f0] px-5 py-4">
          <div>
            {title ? (
              <h2 className="font-display text-base font-semibold tracking-tight text-[#172b24]">
                {title}
              </h2>
            ) : null}
            {subtitle ? <p className="mt-0.5 text-sm text-[#64748b]">{subtitle}</p> : null}
          </div>
          {headerAction ? <div>{headerAction}</div> : null}
        </header>
      ) : null}
      <div className="p-5">{children}</div>
      {footer ? (
        <footer className="rounded-b-xl border-t border-[#e2e8f0] bg-[#f4f7f5]/70 px-5 py-3">
          {footer}
        </footer>
      ) : null}
    </section>
  );
}
