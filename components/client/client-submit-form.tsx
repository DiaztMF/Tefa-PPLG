"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { StudentFadeIn } from "@/components/student/student-motion-shell"

const SERVICES = [
  "Web Development",
  "Mobile Development",
  "UI/UX Design",
  "Digital Products & Templates",
] as const

const BUDGETS = [
  "< 5 Juta",
  "5 - 15 Juta",
  "15 - 30 Juta",
  "> 30 Juta",
] as const

interface ClientSubmitFormProps {
  defaultName: string
}

export function ClientSubmitForm({ defaultName }: ClientSubmitFormProps) {
  const router = useRouter()
  const [name, setName] = useState(defaultName)
  const [org, setOrg] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [service, setService] = useState<string>(SERVICES[0])
  const [budget, setBudget] = useState<string>(BUDGETS[1])
  const [brief, setBrief] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)

    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, org, whatsapp, service, budget, brief }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal mengirim brief.")
        return
      }
      toast.success("Brief berhasil diajukan dan terhubung ke akun Anda.")
      router.push("/client/briefs")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat mengirim brief.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <StudentFadeIn>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Konsultasi Proyek
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Ajukan Brief Baru
            </h1>
            <p className="text-sm text-muted-foreground">
              Ceritakan kebutuhan aplikasi atau sistem Anda untuk ditindaklanjuti oleh tim TeFa PPLG.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full px-4">
            <Link href="/client/briefs">Kembali ke Brief Saya</Link>
          </Button>
        </div>
      </StudentFadeIn>

      <StudentFadeIn delay={0.08}>
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-medium">
                  Nama Lengkap *
                </Label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org" className="text-xs font-medium">
                  Instansi / Perusahaan
                </Label>
                <Input
                  id="org"
                  placeholder="Contoh: PT Maju Bersama / UMKM"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="text-xs font-medium">
                  Nomor WhatsApp *
                </Label>
                <Input
                  id="whatsapp"
                  required
                  placeholder="081234567890"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium">Layanan</Label>
                <Select value={service} onValueChange={setService}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium">Estimasi Budget</Label>
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUDGETS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brief" className="text-xs font-medium">
                Ringkasan Kebutuhan Proyek *
              </Label>
              <Textarea
                id="brief"
                required
                rows={5}
                placeholder="Jelaskan fitur utama, target pengguna, dan estimasi waktu yang diharapkan..."
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
              <Button
                asChild
                type="button"
                variant="outline"
                className="rounded-full px-5"
              >
                <Link href="/client/briefs">Batal</Link>
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full px-6"
              >
                {isSaving ? "Mengirim..." : "Kirim Brief"}
              </Button>
            </div>
          </form>
        </div>
      </StudentFadeIn>
    </div>
  )
}
