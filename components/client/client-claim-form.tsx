"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ClientClaimForm() {
  const router = useRouter()
  const [trackingToken, setTrackingToken] = useState("")
  const [isClaiming, setIsClaiming] = useState(false)

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault()
    const token = trackingToken.trim()
    if (!token) return

    setIsClaiming(true)
    try {
      const res = await fetch("/api/client/briefs/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingToken: token }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal mengklaim kode tracking.")
        return
      }
      setTrackingToken("")
      toast.success("Brief berhasil ditautkan ke akun Anda.")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat mengklaim brief.")
    } finally {
      setIsClaiming(false)
    }
  }

  return (
    <form onSubmit={handleClaim} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="claimToken" className="text-xs font-medium">
          Kode Tracking Brief Lama
        </Label>
        <Input
          id="claimToken"
          required
          placeholder="Tempel kode tracking di sini..."
          value={trackingToken}
          onChange={(e) => setTrackingToken(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={isClaiming}
        className="w-full rounded-full"
      >
        {isClaiming ? "Menautkan..." : "Klaim ke Akun Saya"}
      </Button>
    </form>
  )
}
