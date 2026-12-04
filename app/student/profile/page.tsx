import { getCachedSession, getCachedStudent } from "@/lib/auth-session"
import { StudentProfileForm } from "@/components/student/student-profile-form"

export const dynamic = "force-dynamic"

export default async function StudentProfilePage() {
  const session = await getCachedSession()
  if (!session) return null

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const student = await getCachedStudent(
    String(user.id),
    String(user.email ?? ""),
    user.name
  )

  if (!student) return null

  return <StudentProfileForm student={student} />
}
