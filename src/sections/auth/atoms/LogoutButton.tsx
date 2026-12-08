"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import Button from "@/shared-ui/components/Button";

export function LogoutButton() {
  const authApi = useAuthApi();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      loading={isLoading}
      leftIcon={LogOut}
      onClick={handleLogout}
      className="border-white/30 bg-white/10 text-white hover:bg-white/20"
    >
      {isLoading ? "Keluar..." : "Keluar"}
    </Button>
  );
}
