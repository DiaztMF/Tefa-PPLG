"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ClientGuestLookup() {
  const router = useRouter()
  const [trackingToken, setTrackingToken] = useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const token = trackingToken.trim()
    if (!token) return
    router.push(`/client/briefs/${token}`)
  }

  return (
    <div className="bg-subtle-grid flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo href="/" size={40} showText subtitle="Client Portal" />
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-bold text-foreground">
              Lacak Pengajuan Brief
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Masukkan kode tracking atau masuk dengan akun Client untuk melihat seluruh riwayat brief.
            </p>
          </div>
        </div>

        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <div className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="trackingToken" className="text-xs font-medium">
                  Kode Tracking
                </Label>
                <Input
                  id="trackingToken"
                  required
                  placeholder="Masukkan kode tracking dari email/WA"
                  value={trackingToken}
                  onChange={(event) => setTrackingToken(event.target.value)}
                />
              </div>

              <Button type="submit" className="w-full rounded-full">
                Lacak Status Brief
              </Button>
            </form>

            <div className="border-t border-border pt-4 text-center space-y-3">
              <p className="text-xs text-muted-foreground">
                Punya akun Client atau ingin kelola banyak proyek?
              </p>
              <Button asChild variant="outline" className="w-full rounded-full">
                <Link href="/login?role=client">Masuk / Daftar Akun Client</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Portal Publik
          </Link>
        </div>
      </div>
    </div>
  )
}
