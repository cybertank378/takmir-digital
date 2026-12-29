import { APP_VERSION } from "@/libs/appVersion";

interface AppVersionFooterProps {
  readonly className?: string;
}

export function AppVersionFooter({ className = "" }: AppVersionFooterProps) {
  return (
    <footer
      className={`sticky bottom-0 z-30 mt-auto w-full border-t border-slate-200/80 bg-white/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] text-xs text-slate-500 backdrop-blur-sm max-md:static max-md:pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:px-6 print:hidden ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
          <span>TakmirDigital v{APP_VERSION}</span>
        </div>
        <p className="text-[11px] text-slate-500">
          &copy; {new Date().getFullYear()} LTMNU Kota Tangerang &middot; Sistem Aktif
        </p>
      </div>
    </footer>
  );
}
