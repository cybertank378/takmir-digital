import { Suspense } from "react";
import { VerifyEmailForm } from "@/sections/auth/organisms/VerifyEmailForm";

export function VerifyEmailSection() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-sm text-[#64748b]">Memuat formulir verifikasi...</div>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
