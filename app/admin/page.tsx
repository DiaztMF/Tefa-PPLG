import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getBriefs, getProjects, getStudents } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { StudentFadeIn } from "@/components/student/student-motion-shell";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [projects, students, briefs] = await Promise.all([
    getProjects(),
    getStudents(),
    getBriefs(),
  ]);

  const pendingCount = projects.filter((p) => p.status === "pending").length;

  return (
    <div className="space-y-10">
      <StudentFadeIn>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Admin CMS Studio
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ringkasan Studio
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola portofolio karya siswa, direktori talenta, dan prospek pesanan proyek industri.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/briefs"
              className="inline-flex h-10 items-center rounded-full bg-card px-5 text-xs font-medium text-foreground ring-1 ring-slate-900/10 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted active:scale-[0.98]"
            >
              Inbound Briefs
            </Link>
            <Link
              href="/admin/projects"
              className="group inline-flex h-10 items-center gap-3 rounded-full bg-primary pl-5 pr-1.5 text-xs font-medium text-primary-foreground shadow-[0_10px_24px_-8px_rgba(19,106,213,0.45)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-primary/95 active:scale-[0.98]"
            >
              <span>Kelola Proyek</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </StudentFadeIn>

      <StudentFadeIn delay={0.08}>
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Total Proyek Showcase
              </p>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {projects.length}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {pendingCount > 0
                  ? `${pendingCount} menunggu kurasi admin`
                  : "Semua proyek sudah ditinjau"}
              </p>
            </div>

            <div className="p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Total Talenta Siswa
              </p>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {students.length}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Otomatisasi kelas per 1 Juli aktif
              </p>
            </div>

            <div className="p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Total Inbound Brief
              </p>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {briefs.length}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Prospek pesanan proyek klien
              </p>
            </div>
          </div>
        </div>
      </StudentFadeIn>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <StudentFadeIn delay={0.14} className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Proyek Baru Terdaftar
            </h2>
            <Link
              href="/admin/projects"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-primary"
            >
              <span>Kelola semua</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
              {projects.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  href="/admin/projects"
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.category} · {p.team.length} Siswa
                    </p>
                  </div>
                  <Badge
                    className="rounded-full"
                    variant={
                      p.status === "pending"
                        ? "secondary"
                        : p.status === "rejected"
                          ? "destructive"
                          : "default"
                    }
                  >
                    {p.status === "pending"
                      ? "Menunggu"
                      : p.status === "rejected"
                        ? "Ditolak"
                        : "Disetujui"}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </StudentFadeIn>

        <StudentFadeIn delay={0.2} className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Brief Prospek Terkini
            </h2>
            <Link
              href="/admin/briefs"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-primary"
            >
              <span>Lihat semua</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
              {briefs.slice(0, 4).map((b) => (
                <Link
                  key={b.id}
                  href="/admin/briefs"
                  className="block space-y-1 px-5 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted/50"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground">
                      {b.org && b.org !== "-" ? b.org : b.name}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {b.budget}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {b.briefText}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </StudentFadeIn>
      </div>
    </div>
  );
}
