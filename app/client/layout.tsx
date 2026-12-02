import type { Metadata } from "next"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { ClientShell } from "@/components/client/client-shell"

export const metadata: Metadata = {
  title: "Portal Client",
  robots: {
    index: false,
    follow: false,
  },
}

export const dynamic = "force-dynamic"

export default async function ClientLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)

  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined

  const role = typeof user?.role === "string" ? user.role : ""
  const isClientOrAdmin =
    Boolean(session) &&
    (role === "klien" || role === "client" || role === "admin")

  if (!isClientOrAdmin || !user) {
    return children
  }

  return (
    <ClientShell
      user={{
        name: String(user.name || user.email || "Klien TeFa"),
        email: String(user.email || ""),
      }}
    >
      {children}
    </ClientShell>
  )
}
