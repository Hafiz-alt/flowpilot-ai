import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.2),transparent_38%),radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.1),transparent_28%)]" />
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mx-auto mb-7 flex w-fit items-center gap-3 font-semibold tracking-tight"
        >
          <BrandLogo size="lg" />
        </Link>
        {children}
      </div>
    </main>
  );
}
