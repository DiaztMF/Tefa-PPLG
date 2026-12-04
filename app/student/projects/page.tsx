import { getCachedSession, getCachedStudent } from "@/lib/auth-session"
import { getProjects } from "@/lib/db/queries"
import { StudentProjectsView } from "@/components/student/student-projects-view"

export const dynamic = "force-dynamic"

export default async function StudentProjectsPage() {
  const session = await getCachedSession()
  if (!session) return null

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const [student, allProjects] = await Promise.all([
    getCachedStudent(
      String(user.id),
      String(user.email ?? ""),
      user.name
    ),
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
