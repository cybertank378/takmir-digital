"use client";

import { Sparkles } from "lucide-react";

interface IslamicErrorQuoteCardProps {
  readonly arabicQuote: string;
  readonly translation: string;
  readonly reference: string;
}

export function IslamicErrorQuoteCard({
  arabicQuote,
  translation,
  reference,
}: IslamicErrorQuoteCardProps) {
  return (
    <div className="rounded-xl border border-[#b7e1cc] bg-[#eaf5ef]/75 px-4 py-3.5 text-center">
      <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#16734f]">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Pengingat Hikmah</span>
      </div>
      <p dir="rtl" lang="ar" className="text-base font-semibold leading-relaxed text-[#064d36]">
        {arabicQuote}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[#334155]">“{translation}”</p>
      <p className="mt-0.5 text-[11px] font-medium text-[#64748b]">{reference}</p>
    </div>
  );
}
