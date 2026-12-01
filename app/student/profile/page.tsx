import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { ensureStudentForUser } from "@/lib/db/queries"
import { StudentProfileForm } from "@/components/student/student-profile-form"

export const dynamic = "force-dynamic"

export default async function StudentProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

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

  if (!student) return null

  return <StudentProfileForm student={student} />
}
