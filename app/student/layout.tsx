import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCachedSession, getCachedStudent } from "@/lib/auth-session"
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
  const session = await getCachedSession()
  if (!session) {
    redirect("/login?role=student&callbackUrl=/student")
  }

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
    mustChangePassword?: boolean | null
  }

  const student = await getCachedStudent(
    String(user.id),
    String(user.email ?? ""),
    user.name
  )

  return (
    <StudentShell
      student={student}
      mustChangePassword={Boolean(user.mustChangePassword)}
    >
      {children}
    </StudentShell>
  )
}
