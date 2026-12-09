import { redirect } from "next/navigation"
import { getCachedSession, getCachedStudent } from "@/lib/auth-session"
import { getProjectById, getStudents } from "@/lib/db/queries"
import { StudentSubmitForm } from "@/components/student/student-submit-form"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ edit?: string }>
}

export default async function StudentSubmitPage({ searchParams }: PageProps) {
  const session = await getCachedSession()
  if (!session) return null

  const { edit } = await searchParams
  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const [student, allStudents, editingProject] = await Promise.all([
    getCachedStudent(
      String(user.id),
      String(user.email ?? ""),
      user.name
    ),
    getStudents(),
    edit ? getProjectById(edit) : Promise.resolve(null),
  ])

  const canEditProject =
    Boolean(editingProject) &&
    Boolean(student?.id) &&
    (editingProject?.submittedBy === student?.id ||
      editingProject?.team.some((member) => member.studentId === student?.id))

  if (edit && !canEditProject) {
    redirect("/student/projects")
  }

  return (
    <StudentSubmitForm
      students={allStudents}
      currentStudentId={student?.id ?? ""}
      editingProject={editingProject}
    />
  )
}
