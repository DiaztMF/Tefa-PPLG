import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { ensureStudentForUser, getProjects } from "@/lib/db/queries"
import { StudentProjectsView } from "@/components/student/student-projects-view"

export const dynamic = "force-dynamic"

export default async function StudentProjectsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const [student, allProjects] = await Promise.all([
    ensureStudentForUser({
      id: String(user.id),
      email: String(user.email ?? ""),
      name: user.name,
    }),
    getProjects(),
  ])

  const myProjects = student
    ? allProjects.filter(
        (p) =>
          p.submittedBy === student.id ||
          p.team.some((m) => m.studentId === student.id)
      )
    : []

  return (
    <StudentProjectsView
      initialProjects={myProjects}
      currentStudentId={student?.id ?? ""}
    />
  )
}
