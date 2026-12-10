import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { getCachedSession } from "@/lib/auth-session"
import { getBriefsByUser } from "@/lib/db/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ClientClaimForm } from "@/components/client/client-claim-form"
import { ClientGuestLookup } from "@/components/client/client-guest-lookup"
import { StudentFadeIn } from "@/components/student/student-motion-shell"

export const dynamic = "force-dynamic"

export default async function ClientPage() {
  const session = await getCachedSession()

  const user = session?.user as
    | { id: string; name?: string | null; email?: string | null; role?: string | null }
    | undefined

  const role = typeof user?.role === "string" ? user.role : ""
  const isClientOrAdmin =
    Boolean(session) &&
    (role === "klien" || role === "client" || role === "admin")

  if (!isClientOrAdmin || !user) {
    return <ClientGuestLookup />
  }

  const myBriefs = await getBriefsByUser(String(user.id))
  const newCount = myBriefs.filter((b) => b.status === "Baru").length
  const inProgressCount = myBriefs.filter(
    (b) => b.status === "Diproses" || b.status === "Dalam Review"
  ).length
  const doneCount = myBriefs.filter((b) => b.status === "Selesai").length

  return (
    <div className="space-y-10">
      <StudentFadeIn>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Client Portal
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {user.name || "Mitra Klien"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/client/briefs"
              className="inline-flex h-10 items-center rounded-full bg-card px-5 text-xs font-medium text-foreground ring-1 ring-slate-900/10 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted active:scale-[0.98]"
            >
              Brief Saya
            </Link>
            <Link
              href="/client/submit"
              className="group inline-flex h-10 items-center gap-3 rounded-full bg-primary pl-5 pr-1.5 text-xs font-medium text-primary-foreground shadow-[0_10px_24px_-8px_rgba(19,106,213,0.45)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-primary/95 active:scale-[0.98]"
            >
              <span>Ajukan Brief</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </StudentFadeIn>

      <StudentFadeIn delay={0.08}>
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <div className="grid grid-cols-2 overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-border [&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-border lg:grid-cols-4 lg:divide-x lg:divide-border lg:[&>*:nth-child(even)]:border-l-0 lg:[&>*:nth-child(n+3)]:border-t-0">
            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Total Brief
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-foreground">
                {myBriefs.length}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Terhubung ke akun Anda
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Baru
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-primary">
                {newCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Menunggu respon tim TeFa
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Diproses
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-amber-600">
                {inProgressCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Sedang dikerjakan / review
              </p>
            </div>

            <div className="p-4 sm:p-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Selesai
              </p>
              <p className="mt-3 font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-emerald-600">
                {doneCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Proyek rampung
              </p>
            </div>
          </div>
        </div>
      </StudentFadeIn>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <StudentFadeIn delay={0.14} className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Brief Terbaru
            </h2>
            <Link
              href="/client/briefs"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-primary"
            >
              <span>Lihat semua</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            {myBriefs.length === 0 ? (
              <div className="rounded-[calc(1.75rem-0.375rem)] bg-card p-10 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]">
                <p className="text-sm font-medium text-foreground">
                  Belum ada brief pada akun ini
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ajukan brief proyek baru atau klaim brief lama menggunakan kode tracking.
                </p>
                <Button asChild size="sm" className="mt-4 rounded-full">
                  <Link href="/client/submit">Ajukan Brief Pertama</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-card shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
                {myBriefs.slice(0, 5).map((brief) => (
                  <Link
                    key={brief.id}
                    href={
                      brief.trackingToken
                        ? `/client/briefs/${brief.trackingToken}`
                        : "/client/briefs"
                    }
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {brief.service} - {brief.budget}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {brief.briefText}
                      </p>
                    </div>
                    <Badge
                      className="rounded-full shrink-0"
                      variant={
                        brief.status === "Selesai"
                          ? "default"
                          : brief.status === "Baru"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {brief.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </StudentFadeIn>

        <StudentFadeIn delay={0.2} className="space-y-4">
          <div className="px-1">
            <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
              Klaim Brief Lama
            </h2>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="space-y-4 rounded-[calc(1.75rem-0.375rem)] bg-card p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pernah mengirim brief sebelum membuat akun? Masukkan kode tracking untuk menautkannya ke dashboard ini.
              </p>
              <ClientClaimForm />
            </div>
          </div>
        </StudentFadeIn>
      </div>
    </div>
  )
}
