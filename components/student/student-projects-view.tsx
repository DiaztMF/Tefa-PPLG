"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ExternalLink,
  FolderKanban,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import type { ProjectItem } from "@/lib/db/queries"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StudentFadeIn } from "@/components/student/student-motion-shell"

interface StudentProjectsViewProps {
  initialProjects: ProjectItem[]
  currentStudentId: string
}

type StatusFilter = "all" | "approved" | "pending" | "rejected"

const STATUS_MAP: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  approved: { label: "Disetujui", variant: "default" },
  pending: { label: "Menunggu Review", variant: "secondary" },
  rejected: { label: "Ditolak", variant: "destructive" },
}

export function StudentProjectsView({
  initialProjects,
  currentStudentId,
}: StudentProjectsViewProps) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filtered = projects.filter((p) => {
    const status = p.status ?? "approved"
    return filter === "all" ? true : status === filter
  })

  async function handleDelete(projectId: string) {
    if (!window.confirm("Yakin ingin menghapus pengajuan proyek ini?")) return

    setDeletingId(projectId)
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal menghapus proyek.")
        return
      }
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
      toast.success("Proyek berhasil dihapus.")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat menghapus proyek.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <StudentFadeIn>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Portofolio & Kurasi
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Proyek Saya
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola pengajuan proyek, cek catatan review, atau ajukan ulang karya yang perlu revisi.
            </p>
          </div>

          <Tabs
            value={filter}
            onValueChange={(val) => setFilter(val as StatusFilter)}
          >
            <TabsList className="rounded-full p-1">
              <TabsTrigger value="all" className="rounded-full">
                Semua ({projects.length})
              </TabsTrigger>
              <TabsTrigger value="approved" className="rounded-full">
                Disetujui (
                {
                  projects.filter((p) => (p.status ?? "approved") === "approved")
                    .length
                }
                )
              </TabsTrigger>
              <TabsTrigger value="pending" className="rounded-full">
                Menunggu (
                {projects.filter((p) => p.status === "pending").length})
              </TabsTrigger>
              <TabsTrigger value="rejected" className="rounded-full">
                Ditolak (
                {projects.filter((p) => p.status === "rejected").length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </StudentFadeIn>

      {filtered.length === 0 ? (
        <StudentFadeIn delay={0.08}>
          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="rounded-[calc(1.75rem-0.375rem)] bg-card p-10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FolderKanban className="h-5 w-5" />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada proyek pada filter ini</EmptyTitle>
                  <EmptyDescription>
                    Ajukan proyek baru untuk ditampilkan di Showcase TeFa PPLG.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button asChild size="sm" className="rounded-full px-5">
                    <Link href="/student/submit">Ajukan Proyek</Link>
                  </Button>
                </EmptyContent>
              </Empty>
            </div>
          </div>
        </StudentFadeIn>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((project, index) => {
            const status = project.status ?? "approved"
            const badge = STATUS_MAP[status] ?? {
              label: status,
              variant: "outline" as const,
            }
            const isTeamMember =
              project.submittedBy === currentStudentId ||
              project.team.some(
                (member) => member.studentId === currentStudentId
              )
            const canEdit = isTeamMember
            const canDelete =
              isTeamMember && (status === "pending" || status === "rejected")

            return (
              <StudentFadeIn key={project.id} delay={0.04 * index}>
                <div className="h-full rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h2 className="font-heading text-base font-semibold leading-snug text-foreground">
                            {project.title}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            {project.category} ·{" "}
                            <span className="tabular-nums">
                              {project.createdAt}
                            </span>
                          </p>
                        </div>
                        <Badge variant={badge.variant} className="rounded-full">
                          {badge.label}
                        </Badge>
                      </div>

                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {project.description}
                      </p>

                      {project.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {project.techStack.slice(0, 5).map((tech) => (
                            <Badge
                              key={tech}
                              variant="outline"
                              className="rounded-full text-[11px]"
                            >
                              {tech}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {status === "rejected" && project.rejectionNote && (
                        <Alert
                          variant="destructive"
                          className="rounded-2xl bg-destructive/5 py-2.5"
                        >
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle className="text-xs font-semibold">
                            Catatan Penolakan Admin
                          </AlertTitle>
                          <AlertDescription className="text-xs">
                            {project.rejectionNote}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                      <div className="flex items-center gap-2">
                        {status === "approved" && (
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                          >
                            <Link href={`/showcase/${project.id}`}>
                              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                              Lihat di Showcase
                            </Link>
                          </Button>
                        )}
                        {canEdit && (
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                          >
                            <Link href={`/student/submit?edit=${project.id}`}>
                              <Pencil className="mr-1.5 h-3.5 w-3.5" />
                              {status === "rejected"
                                ? "Revisi & Ajukan Ulang"
                                : "Edit"}
                            </Link>
                          </Button>
                        )}
                      </div>

                      {canDelete && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="rounded-full"
                          disabled={deletingId === project.id}
                          onClick={() => handleDelete(project.id)}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          {deletingId === project.id ? "Menghapus..." : "Hapus"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </StudentFadeIn>
            )
          })}
        </div>
      )}
    </div>
  )
}
