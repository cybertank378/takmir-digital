"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

interface AuthDetailFieldProps {
  readonly label: string;
  readonly href: string;
  readonly isActive: boolean;
}

export function AuthDetailField({ label, href, isActive }: AuthDetailFieldProps) {
  const router = useRouter();

  const handleNavigate = () => {
    router.push(href);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      color={isActive ? "primary" : "secondary"}
      fullWidth
      onClick={handleNavigate}
      aria-current={isActive ? "page" : undefined}
      className={`min-h-11 min-w-0 overflow-hidden whitespace-normal rounded-lg px-3 py-2 text-center text-sm leading-tight ${
        isActive
          ? "bg-white font-semibold text-[#064d36] shadow-xs hover:bg-white"
          : "font-medium text-[#64748b] hover:bg-white/60 hover:text-[#172b24]"
      }`}
    >
      <span className="min-w-0 break-words leading-tight">{label}</span>
    </Button>
  );
}
