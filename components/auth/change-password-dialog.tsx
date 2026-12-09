"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ChangePasswordDialogProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  forced?: boolean
  onSuccess?: () => void
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
  forced = false,
  onSuccess,
}: ChangePasswordDialogProps) {
  const router = useRouter()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  function resetForm() {
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setErrorMessage("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage("")

    if (newPassword.length < 8) {
      setErrorMessage("Kata sandi baru minimal 8 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi baru tidak cocok.")
      return
    }
    if (newPassword === currentPassword) {
      setErrorMessage("Kata sandi baru harus berbeda dari kata sandi saat ini.")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Gagal mengubah kata sandi.")
        return
      }

      toast.success("Kata sandi berhasil diperbarui.")
      resetForm()
      onSuccess?.()
      onOpenChange?.(false)
      router.refresh()
    } catch {
      setErrorMessage("Gagal menghubungi server. Silakan coba lagi.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (forced && !nextOpen) return
        if (!nextOpen) resetForm()
        onOpenChange?.(nextOpen)
      }}
    >
      <DialogContent
        showCloseButton={!forced}
        onEscapeKeyDown={(e) => {
          if (forced) e.preventDefault()
        }}
        onInteractOutside={(e) => {
          if (forced) e.preventDefault()
        }}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <DialogTitle>
            {forced ? "Ubah Kata Sandi Default" : "Ubah Kata Sandi"}
          </DialogTitle>
          <DialogDescription>
            {forced
              ? "Anda masih menggunakan kata sandi default. Demi keamanan akun, silakan buat kata sandi baru sebelum melanjutkan."
              : "Perbarui kata sandi akun Anda. Gunakan minimal 8 karakter."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {errorMessage && (
            <Alert variant="destructive" role="alert">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                {errorMessage}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="current-password" className="text-xs font-medium">
              Kata Sandi Saat Ini
            </Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showCurrent ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={
                  showCurrent
                    ? "Sembunyikan kata sandi saat ini"
                    : "Lihat kata sandi saat ini"
                }
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-password" className="text-xs font-medium">
              Kata Sandi Baru (min. 8 karakter)
            </Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showNew ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={
                  showNew
                    ? "Sembunyikan kata sandi baru"
                    : "Lihat kata sandi baru"
                }
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm-password" className="text-xs font-medium">
              Konfirmasi Kata Sandi Baru
            </Label>
            <Input
              id="confirm-password"
              type={showNew ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            {!forced && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange?.(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
            )}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Simpan Kata Sandi Baru"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
