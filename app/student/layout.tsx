import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { ensureStudentForUser } from "@/lib/db/queries"
import { StudentShell } from "@/components/student/student-shell"

export const metadata: Metadata = {
  title: "Student Workspace",
  robots: {
    index: false,
    follow: false,
  },
}

export const dynamic = "force-dynamic"

export default async function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    redirect("/login?role=student&callbackUrl=/student")
  }

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const student = await ensureStudentForUser({
    id: String(user.id),
    email: String(user.email ?? ""),
    name: user.name,
  })

  return <StudentShell student={student}>{children}</StudentShell>
}
