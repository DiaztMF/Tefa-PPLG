"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { optimizeImageFile } from "@/lib/utils/optimize-image"
import type { ProjectItem, StudentItem } from "@/lib/db/queries"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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

const CATEGORIES = [
  "Web Application",
  "Mobile Application",
  "UI/UX Design",
  "Digital Products & Templates",
] as const

interface StudentSubmitFormProps {
  students: StudentItem[]
  currentStudentId: string
  editingProject?: ProjectItem | null
}

export function StudentSubmitForm({
  students,
  currentStudentId,
  editingProject,
}: StudentSubmitFormProps) {
  const router = useRouter()
  const isEditing = Boolean(editingProject)

  const [title, setTitle] = useState(editingProject?.title ?? "")
  const [category, setCategory] = useState(
    editingProject?.category ?? CATEGORIES[0]
  )
  const [description, setDescription] = useState(
    editingProject?.description ?? ""
  )
  const [longDescription, setLongDescription] = useState(
    editingProject?.longDescription ?? ""
  )
  const [techStackStr, setTechStackStr] = useState(
    editingProject?.techStack.join(", ") ?? ""
  )
  const [liveUrl, setLiveUrl] = useState(editingProject?.liveUrl ?? "")
  const [repoUrl, setRepoUrl] = useState(editingProject?.repoUrl ?? "")
  const [imageUrl, setImageUrl] = useState(editingProject?.imageUrl ?? "")
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (editingProject && editingProject.team.length > 0) {
      return editingProject.team.map((m) => m.studentId)
    }
    return currentStudentId ? [currentStudentId] : []
  })
  const [roles, setRoles] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    if (editingProject) {
      for (const m of editingProject.team) {
        initial[m.studentId] = m.role
      }
    }
    return initial
  })
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  function toggleStudent(studentId: string) {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    )
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const optimizedFile = await optimizeImageFile(file, "project")
      const formData = new FormData()
      formData.append("file", optimizedFile)
      formData.append("kind", "project")
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || !data.url) {
        toast.error(data.error || "Gagal mengunggah cover proyek.")
        return
      }
      setImageUrl(data.url)
      toast.success("Cover proyek berhasil diunggah.")
    } catch {
      toast.error("Gagal mengunggah cover proyek.")
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error("Judul dan ringkasan proyek wajib diisi.")
      return
    }
    if (!isEditing && selectedIds.length === 0) {
      toast.error("Pilih minimal 1 anggota tim proyek.")
      return
    }

    setIsSaving(true)
    try {
      const techStack = techStackStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)

      const team = selectedIds.map((studentId) => ({
        studentId,
        role: roles[studentId] || "Developer",
      }))

      const endpoint = isEditing
        ? `/api/projects/${editingProject!.id}`
        : "/api/projects"
      const method = isEditing ? "PUT" : "POST"

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          longDescription: longDescription || description,
          techStack,
          liveUrl: liveUrl || null,
          repoUrl: repoUrl || null,
          imageUrl: imageUrl || null,
          team,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal menyimpan proyek.")
        return
      }

      toast.success(
        isEditing
          ? "Proyek diperbarui dan diajukan ulang untuk review."
          : "Proyek berhasil diajukan untuk review admin."
      )
      router.push("/student/projects")
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan proyek.")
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
              Kurasi Showcase
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              {isEditing ? "Revisi & Ajukan Ulang Proyek" : "Ajukan Proyek Baru"}
            </h1>
            <p className="text-sm text-muted-foreground">
              Lengkapi detail proyek agar mudah ditinjau oleh admin dan menarik di Showcase publik.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full px-4">
            <Link href="/student/projects">Kembali ke Proyek Saya</Link>
          </Button>
        </div>
      </StudentFadeIn>

      <StudentFadeIn delay={0.08}>
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8"
          >
            <div className="space-y-1">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Detail Proyek
              </h2>
              <p className="text-xs text-muted-foreground">
                Proyek yang diajukan akan berstatus Menunggu Review sampai disetujui admin.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-xs font-medium">
                  Judul Proyek *
                </Label>
                <Input
                  id="title"
                  required
                  placeholder="Contoh: Sistem Absensi QR Sekolah"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium">Kategori *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-medium">
                Ringkasan Singkat *
              </Label>
              <Input
                id="description"
                required
                placeholder="Penjelasan 1-2 kalimat mengenai proyek ini"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="longDescription" className="text-xs font-medium">
                Deskripsi Lengkap
              </Label>
              <Textarea
                id="longDescription"
                rows={4}
                placeholder="Fitur utama, tantangan teknis, dan dampak proyek..."
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="techStack" className="text-xs font-medium">
                  Tech Stack (pisahkan dengan koma)
                </Label>
                <Input
                  id="techStack"
                  placeholder="Next.js, TypeScript, PostgreSQL"
                  value={techStackStr}
                  onChange={(e) => setTechStackStr(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium">Cover / Screenshot</Label>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="https://... atau upload file"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <Label
                    htmlFor="cover-upload"
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {isUploading ? "..." : "Upload"}
                  </Label>
                  <input
                    id="cover-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleCoverUpload}
                    disabled={isUploading}
                    className="sr-only"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="liveUrl" className="text-xs font-medium">
                  URL Live / Demo
                </Label>
                <Input
                  id="liveUrl"
                  type="url"
                  placeholder="https://proyek-kamu.com"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="repoUrl" className="text-xs font-medium">
                  URL Repository GitHub
                </Label>
                <Input
                  id="repoUrl"
                  type="url"
                  placeholder="https://github.com/username/repo"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                />
              </div>
            </div>

            {!isEditing && (
              <div className="space-y-2">
                <Label className="text-xs font-medium">
                  Anggota Tim ({selectedIds.length} dipilih)
                </Label>
                <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl border border-border p-3">
                  {students.map((std) => {
                    const checked = selectedIds.includes(std.id)
                    return (
                      <div
                        key={std.id}
                        className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-1.5 hover:bg-muted/60"
                      >
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleStudent(std.id)}
                          />
                          <span>{std.name}</span>
                        </label>
                        {checked && (
                          <Input
                            placeholder="Peran (mis. Frontend)"
                            value={roles[std.id] ?? ""}
                            onChange={(e) =>
                              setRoles((prev) => ({
                                ...prev,
                                [std.id]: e.target.value,
                              }))
                            }
                            className="h-7 w-40 text-xs"
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
              <Button
                asChild
                type="button"
                variant="outline"
                className="rounded-full px-5"
              >
                <Link href="/student/projects">Batal</Link>
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full px-6"
              >
                {isSaving
                  ? "Menyimpan..."
                  : isEditing
                    ? "Simpan & Ajukan Ulang"
                    : "Ajukan Proyek"}
              </Button>
            </div>
          </form>
        </div>
      </StudentFadeIn>
    </div>
  )
}
