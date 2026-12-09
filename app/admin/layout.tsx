import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCachedSession } from "@/lib/auth-session";
import { isDatabaseConfigured } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!isDatabaseConfigured()) {
    return <AdminShell>{children}</AdminShell>;
  }

  const session = await getCachedSession();
  if (!session) {
    redirect("/login?role=admin&callbackUrl=/admin");
  }

  const user = session.user as {
    role?: unknown;
    mustChangePassword?: boolean | null;
  };

  if (user.role !== "admin") {
    redirect("/");
  }

  return (
    <AdminShell mustChangePassword={Boolean(user.mustChangePassword)}>
      {children}
    </AdminShell>
  );
}
