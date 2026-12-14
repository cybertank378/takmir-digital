import type { ErrorCodeVariant } from "@/sections/errors/atoms/IslamicErrorIllustration";
import { IslamicErrorView } from "@/sections/errors/organisms/IslamicErrorView";

interface ErrorPageSectionProps {
  readonly code: ErrorCodeVariant;
  readonly digest?: string;
  readonly onRetry?: () => void;
}

export function ErrorPageSection({ code, digest, onRetry }: ErrorPageSectionProps) {
  return <IslamicErrorView code={code} digest={digest} onRetry={onRetry} />;
}
