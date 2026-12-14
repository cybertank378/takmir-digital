import { redirect } from "next/navigation";
import { LoginSection } from "@/sections/auth/pages/LoginSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function LoginPage() {
  const actor = await getAuthenticatedActor();
  if (actor) {
    redirect("/dashboard");
  }

  return <LoginSection />;
}
