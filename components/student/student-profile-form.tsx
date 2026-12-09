"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { KeyRound, Lock, Upload } from "lucide-react"
import { toast } from "sonner"
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog"
import { optimizeImageFile } from "@/lib/utils/optimize-image"
import type { StudentItem } from "@/lib/db/queries"
import { calculateStudentClass } from "@/lib/utils/student-class"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { StudentFadeIn } from "@/components/student/student-motion-shell"

interface StudentProfileFormProps {
  student: StudentItem
}

export function StudentProfileForm({ student }: StudentProfileFormProps) {
  const router = useRouter()
  const classInfo = calculateStudentClass(student.entryYear)

  const [avatar, setAvatar] = useState(student.avatar || "")
  const [bio, setBio] = useState(student.bio || "")
  const [skillsStr, setSkillsStr] = useState(student.skills.join(", "))
  const [github, setGithub] = useState(student.github || "")
  const [linkedin, setLinkedin] = useState(student.linkedin || "")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)

  const previewSkills = skillsStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const optimizedFile = await optimizeImageFile(file, "avatar")
      const formData = new FormData()
      formData.append("file", optimizedFile)
      formData.append("kind", "avatar")
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || !data.url) {
        toast.error(data.error || "Gagal mengunggah foto profil.")
        return
      }
      setAvatar(data.url)
      toast.success("Foto profil berhasil diunggah.")
    } catch {
      toast.error("Gagal mengunggah foto profil.")
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)

    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatar: avatar || null,
          bio,
          skills: previewSkills,
          github: github || null,
          linkedin: linkedin || null,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal menyimpan profil.")
        return
      }
      toast.success("Profil berhasil diperbarui.")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan profil.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <StudentFadeIn>
        <div className="space-y-2.5">
          <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
            Identitas & Portofolio
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Profil Talenta Saya
          </h1>
          <p className="text-sm text-muted-foreground">
            Lengkapi bio, keahlian, foto, dan tautan portofolio kamu. Data identitas sekolah dikelola oleh admin.
          </p>
        </div>
      </StudentFadeIn>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <StudentFadeIn delay={0.06}>
          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
              <div className="space-y-1">
                <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  Data Sekolah
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dikunci sesuai data resmi SMKN 2 Surakarta.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border border-border">
                  <AvatarImage src={avatar || undefined} alt={student.name} />
                  <AvatarFallback className="bg-secondary font-semibold text-primary">
                    {student.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="avatar-upload"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {isUploading ? "Mengunggah..." : "Ganti Foto"}
                  </Label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarUpload}
                    disabled={isUploading}
                    className="sr-only"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    JPG, PNG, WebP (maks. 5 MB)
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Nama Lengkap
                </Label>
                <Input value={student.name} disabled className="bg-muted/60" />
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Email</Label>
                <Input
                  value={student.email || "-"}
                  disabled
                  className="bg-muted/60"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Kelas / Angkatan
                </Label>
                <Input
                  value={`${classInfo.label} (Masuk ${student.entryYear})`}
                  disabled
                  className="bg-muted/60"
                />
              </div>
            </div>
          </div>
        </StudentFadeIn>

        <StudentFadeIn delay={0.12} className="lg:col-span-2">
          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]"
            >
              <div className="space-y-1">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Informasi Pelengkap
                </h2>
                <p className="text-xs text-muted-foreground">
                  Informasi ini akan tampil di Direktori Talenta Publik.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-xs font-medium">
                  Bio Singkat
                </Label>
                <Textarea
                  id="bio"
                  rows={4}
                  placeholder="Ceritakan minat, fokus keahlian, atau pengalaman proyekmu..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills" className="text-xs font-medium">
                  Keahlian / Tech Stack (pisahkan dengan koma)
                </Label>
                <Input
                  id="skills"
                  placeholder="Next.js, TypeScript, Tailwind CSS, PostgreSQL"
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                />
                {previewSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {previewSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="rounded-full text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="github" className="text-xs font-medium">
                    URL GitHub
                  </Label>
                  <Input
                    id="github"
                    type="url"
                    placeholder="https://github.com/username"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin" className="text-xs font-medium">
                    URL LinkedIn
                  </Label>
                  <Input
                    id="linkedin"
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-full px-6"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPasswordDialogOpen(true)}
                  className="rounded-full px-5"
                >
                  <KeyRound className="mr-2 h-4 w-4" aria-hidden="true" />
                  Ubah Kata Sandi
                </Button>
              </div>
            </form>
          </div>
        </StudentFadeIn>
      </div>
      <ChangePasswordDialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />
    </div>
  )
}
