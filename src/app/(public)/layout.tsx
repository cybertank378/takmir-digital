import type { ReactNode } from "react";

interface PublicLayoutProps {
  readonly children: ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return <div className="min-h-screen bg-[#f4f7f5]">{children}</div>;
}
