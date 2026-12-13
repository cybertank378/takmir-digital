"use client";

import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";
import "@/styles/globals.css";

interface GlobalErrorPageProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function GlobalErrorPage({ error, reset }: GlobalErrorPageProps) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#f4f7f5] text-[#172b24] antialiased">
        <ErrorPageSection code="500" digest={error.digest} onRetry={reset} />
      </body>
    </html>
  );
}
