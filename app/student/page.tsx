import Link from "next/link"
import { AlertCircle, ArrowUpRight, Check, Circle } from "lucide-react"
import { getCachedSession, getCachedStudent } from "@/lib/auth-session"
import { getProjects } from "@/lib/db/queries"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { StudentFadeIn } from "@/components/student/student-motion-shell"

export const dynamic = "force-dynamic"

function getProfileChecklist(
  student: NonNullable<Awaited<ReturnType<typeof getCachedStudent>>>
) {
  const checks = [
    { label: "Foto profil", done: Boolean(student.avatar) },
    {
      label: "Bio singkat",
      done: Boolean(student.bio && student.bio.trim().length > 0),
    },
    { label: "Daftar keahlian", done: student.skills.length > 0 },
    { label: "Tautan GitHub", done: Boolean(student.github) },
    { label: "Tautan LinkedIn", done: Boolean(student.linkedin) },
  ]
  const completed = checks.filter((c) => c.done).length
  const percentage = Math.round((completed / checks.length) * 100)
  return { checks, completed, percentage }
}

export default async function StudentOverviewPage() {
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

  const approvedCount = myProjects.filter(
    (p) => (p.status ?? "approved") === "approved"
  ).length
  const pendingCount = myProjects.filter((p) => p.status === "pending").length
  const rejectedCount = myProjects.filter((p) => p.status === "rejected").length

  const profileInfo = student ? getProfileChecklist(student) : null

  return (
    <div className="space-y-10">
      <StudentFadeIn>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Student Workspace
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {student?.name ?? user.name ?? "Siswa"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/student/profile"
              className="inline-flex h-10 items-center rounded-full bg-card px-5 text-xs font-medium text-foreground ring-1 ring-slate-900/10 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted active:scale-[0.98]"
            >
              Edit Profil
            </Link>
            <Link
              href="/student/submit"
              className="group inline-flex h-10 items-center gap-3 rounded-full bg-primary pl-5 pr-1.5 text-xs font-medium text-primary-foreground shadow-[0_10px_24px_-8px_rgba(19,106,213,0.45)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-primary/95 active:scale-[0.98]"
            >
              <span>Ajukan Proyek</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </StudentFadeIn>

      {rejectedCount > 0 && (
        <StudentFadeIn delay={0.05}>
          <Alert variant="destructive" className="rounded-2xl bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{rejectedCount} proyek perlu revisi</AlertTitle>
            <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Periksa catatan penolakan dari admin lalu ajukan ulang proyek kamu.
              </span>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href="/student/projects">Tinjau Proyek</Link>
              </Button>
            </AlertDescription>
          </Alert>
        </StudentFadeIn>
      )}

      <StudentFadeIn delay={0.08}>
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <div className="grid grid-cols-2 overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-border [&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-border lg:grid-cols-4 lg:divide-x lg:divide-border lg:[&>*:nth-child(even)]:border-l-0 lg:[&>*:nth-child(n+3)]:border-t-0">
            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Total Proyek
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {myProjects.length}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Diajukan & kolaborasi
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Disetujui
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-emerald-600">
                {approvedCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Tayang di showcase
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Menunggu Review
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-amber-600">
                {pendingCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Antrean kurasi admin
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Profil
                </p>
                <span className="text-xs font-semibold tabular-nums text-primary">
                  {profileInfo?.percentage ?? 0}%
                </span>
              </div>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {profileInfo?.completed ?? 0}
                <span className="text-lg font-normal text-muted-foreground">
                  /{profileInfo?.checks.length ?? 5}
                </span>
              </p>
              <Progress
                value={profileInfo?.percentage ?? 0}
                className="mt-3 h-1.5"
              />
            </div>
          </div>
        </div>
      </StudentFadeIn>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <StudentFadeIn delay={0.14} className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Proyek Terbaru
            </h2>
            <Link
              href="/student/projects"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-primary"
            >
              <span>Lihat semua</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            {myProjects.length === 0 ? (
              <div className="rounded-[calc(1.75rem-0.375rem)] bg-card p-10 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]">
                <p className="text-sm font-medium text-foreground">
                  Belum ada proyek yang diajukan
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Bagikan karya perangkat lunak atau desainmu ke Showcase TeFa PPLG.
                </p>
                <Button asChild size="sm" className="mt-4 rounded-full">
                  <Link href="/student/submit">Ajukan Proyek Pertama</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
                {myProjects.slice(0, 5).map((project) => (
                  <Link
                    key={project.id}
                    href="/student/projects"
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {project.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {project.category} ·{" "}
                        <span className="tabular-nums">{project.createdAt}</span>
                      </p>
                    </div>
                    <Badge
                      className="rounded-full"
                      variant={
                        project.status === "approved"
                          ? "default"
                          : project.status === "rejected"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {project.status === "approved"
                        ? "Disetujui"
                        : project.status === "rejected"
                          ? "Ditolak"
                          : "Menunggu"}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </StudentFadeIn>

        {profileInfo && (
          <StudentFadeIn delay={0.2} className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                Kelengkapan Profil
              </h2>
              <Link
                href="/student/profile"
                className="text-xs font-medium text-primary hover:underline"
              >
                Lengkapi
              </Link>
            </div>

            <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
              <div className="divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
                {profileInfo.checks.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-5 py-3.5 text-xs"
                  >
                    <span
                      className={
                        item.done
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {item.label}
                    </span>
                    {item.done ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-muted-foreground/50" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </StudentFadeIn>
        )}
      </div>
    </div>
  )
}
