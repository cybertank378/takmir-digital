"use client";

import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";

interface AppErrorPageProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function AppErrorPage({ error, reset }: AppErrorPageProps) {
  return <ErrorPageSection code="500" digest={error.digest} onRetry={reset} />;
}
