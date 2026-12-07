import { Suspense } from "react";
import { ResetPasswordForm } from "@/sections/auth/organisms/ResetPasswordForm";

export function ResetPasswordSection() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-sm text-[#64748b]">Memuat formulir reset password...</div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
