"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ExternalLink, FileText, PhoneCall, Trash2 } from "lucide-react"
import { toast } from "sonner"
import type { BriefItem } from "@/lib/db/queries"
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

interface ClientBriefsViewProps {
  initialBriefs: BriefItem[]
  whatsappNumber: string
}

type BriefFilter = "all" | "Baru" | "Diproses" | "Selesai"

export function ClientBriefsView({
  initialBriefs,
  whatsappNumber,
}: ClientBriefsViewProps) {
  const router = useRouter()
  const [briefList, setBriefList] = useState(initialBriefs)
  const [filter, setFilter] = useState<BriefFilter>("all")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filtered = briefList.filter((b) =>
    filter === "all" ? true : b.status === filter
  )

  async function handleCancel(briefId: string) {
    if (!window.confirm("Yakin ingin membatalkan pengajuan brief ini?")) return

    setDeletingId(briefId)
    try {
      const res = await fetch(`/api/brief/${briefId}`, { method: "DELETE" })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal membatalkan brief.")
        return
      }
      setBriefList((prev) => prev.filter((b) => b.id !== briefId))
      toast.success("Brief berhasil dibatalkan.")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat membatalkan brief.")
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
              Riwayat Pengajuan
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Brief Saya
            </h1>
            <p className="text-sm text-muted-foreground">
              Pantau status konsultasi proyek Anda atau hubungi tim TeFa PPLG langsung.
            </p>
          </div>

          <Tabs
            value={filter}
            onValueChange={(val) => setFilter(val as BriefFilter)}
          >
            <TabsList className="rounded-full p-1">
              <TabsTrigger value="all" className="rounded-full">
                Semua ({briefList.length})
              </TabsTrigger>
              <TabsTrigger value="Baru" className="rounded-full">
                Baru ({briefList.filter((b) => b.status === "Baru").length})
              </TabsTrigger>
              <TabsTrigger value="Diproses" className="rounded-full">
                Diproses (
                {briefList.filter((b) => b.status === "Diproses").length})
              </TabsTrigger>
              <TabsTrigger value="Selesai" className="rounded-full">
                Selesai (
                {briefList.filter((b) => b.status === "Selesai").length})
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
                    <FileText className="h-5 w-5" />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada brief pada filter ini</EmptyTitle>
                  <EmptyDescription>
                    Ajukan brief proyek baru untuk mulai berkonsultasi dengan tim TeFa PPLG.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button asChild size="sm" className="rounded-full px-5">
                    <Link href="/client/submit">Ajukan Brief</Link>
                  </Button>
                </EmptyContent>
              </Empty>
            </div>
          </div>
        </StudentFadeIn>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((brief, index) => {
            const waText = encodeURIComponent(
              `Halo Admin TeFa PPLG, saya ${brief.name} ingin menanyakan progres brief (${brief.service}) dengan kode tracking: ${brief.trackingToken || brief.id}`
            )
            const waUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${waText}`

            return (
              <StudentFadeIn key={brief.id} delay={0.04 * index}>
                <div className="h-full rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-heading text-base font-semibold text-foreground">
                            {brief.service}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            Budget: {brief.budget} ·{" "}
                            <span className="tabular-nums">
                              {brief.createdAt}
                            </span>
                          </p>
                        </div>
                        <Badge
                          className="rounded-full"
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
                      </div>

                      <p className="line-clamp-3 text-sm text-muted-foreground">
                        {brief.briefText}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {brief.trackingToken && (
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                          >
                            <Link href={`/client/briefs/${brief.trackingToken}`}>
                              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                              Detail
                            </Link>
                          </Button>
                        )}
                        <Button
                          asChild
                          size="sm"
                          className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <a href={waUrl} target="_blank" rel="noreferrer">
                            <PhoneCall className="mr-1.5 h-3.5 w-3.5" />
                            Chat Tim TeFa
                          </a>
                        </Button>
                      </div>

                      {brief.status === "Baru" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="rounded-full"
                          disabled={deletingId === brief.id}
                          onClick={() => handleCancel(brief.id)}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          {deletingId === brief.id ? "Membatalkan..." : "Batalkan"}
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
