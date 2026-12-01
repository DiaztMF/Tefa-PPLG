import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import {
  ensureStudentForUser,
  getProjectById,
  getStudents,
} from "@/lib/db/queries"
import { StudentSubmitForm } from "@/components/student/student-submit-form"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ edit?: string }>
}

export default async function StudentSubmitPage({ searchParams }: PageProps) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const { edit } = await searchParams
  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
  }

  const [student, allStudents, editingProject] = await Promise.all([
    ensureStudentForUser({
      id: String(user.id),
      email: String(user.email ?? ""),
      name: user.name,
    }),
    getStudents(),
    edit ? getProjectById(edit) : Promise.resolve(null),
  ])

  if (
    edit &&
    (!editingProject ||
      editingProject.submittedBy !== student?.id ||
      (editingProject.status !== "pending" &&
        editingProject.status !== "rejected"))
  ) {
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
