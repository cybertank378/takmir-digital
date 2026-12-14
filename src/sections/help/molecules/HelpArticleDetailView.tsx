"use client";

import type { HelpArticle } from "@/sections/help/data/helpCatalog";

interface HelpArticleDetailViewProps {
  readonly article: HelpArticle;
}

export function HelpArticleDetailView({ article }: HelpArticleDetailViewProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-[#dce7e1] bg-white p-6 shadow-xs">
      <span className="inline-block rounded-full bg-[#e4f8eb] px-3 py-1 text-xs font-bold text-[#087447]">
        {article.category}
      </span>
      <h1 className="text-2xl font-bold text-[#073f35]">{article.title}</h1>
      <p className="text-sm text-[#687b72]">{article.summary}</p>
      <div className="rounded-xl border border-[#dce7e1] bg-[#f8fbf9] p-5">
        <h2 className="mb-3 text-sm font-bold text-[#174c43]">Langkah-langkah</h2>
        <div className="space-y-2.5 text-sm leading-relaxed text-[#425b50]">
          {article.steps.map((step, index) => (
            <div key={step} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e4f8eb] text-xs font-bold text-[#087447]">
                {index + 1}
              </span>
              <p className="min-w-0 flex-1">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
