import Link from "next/link";

interface AuthDetailFieldProps {
  readonly label: string;
  readonly href: string;
  readonly isActive: boolean;
}

export function AuthDetailField({ label, href, isActive }: AuthDetailFieldProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-center text-sm transition-all duration-200 ${
        isActive
          ? "bg-white font-semibold text-[#064d36] shadow-xs"
          : "font-medium text-[#64748b] hover:text-[#172b24]"
      }`}
    >
      {label}
    </Link>
  );
}
