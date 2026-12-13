"use client";

import { LogOut } from "lucide-react";
import Button from "@/shared-ui/components/Button";

export interface LogoutButtonProps {
  readonly isLoading?: boolean;
  readonly onLogout: () => void;
}

export function LogoutButton({ isLoading = false, onLogout }: LogoutButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      loading={isLoading}
      leftIcon={LogOut}
      onClick={onLogout}
      className="border-white/30 bg-white/10 text-white hover:bg-white/20"
    >
      {isLoading ? "Keluar..." : "Keluar"}
    </Button>
  );
}
