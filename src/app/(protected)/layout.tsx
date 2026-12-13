import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAuthenticatedActor } from "@/security/AuthContext";
import AppLayout from "@/shared-ui/layout/AppLayout";

interface ProtectedLayoutProps {
  readonly children: ReactNode;
}

export default async function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login?reason=session_expired");
  }

  return (
    <AppLayout
      role={actor.role}
      hasMosque={Boolean(actor.mosqueId)}
      user={{
        id: actor.userId,
        name: actor.name,
        email: actor.email,
        role: actor.role,
        avatar: actor.avatar ?? null,
      }}
    >
      {children}
    </AppLayout>
  );
}
