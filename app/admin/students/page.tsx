"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { StudentItem } from "@/lib/db/queries";
import { calculateStudentClass } from "@/lib/utils/student-class";
import { optimizeImageFile } from "@/lib/utils/optimize-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState<string>("Semua");
  const [newStudent, setNewStudent] = useState({
    name: "",
    entryYear: 2025,
    avatar: "",
    email: "",
    bio: "",
    skillsStr: "",
  });

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then((data) => setStudents(data.students || []))
      .catch(() => setErrorMsg("Gagal memuat data siswa."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleCancel = () => {
    setEditingId(null);
    setNewStudent({
      name: "",
      entryYear: 2025,
      avatar: "",
      email: "",
      bio: "",
      skillsStr: "",
    });
  };

  const handleEdit = (student: StudentItem) => {
    setEditingId(student.id);
    setNewStudent({
      name: student.name,
      entryYear: student.entryYear,
      avatar: student.avatar || "",
      email: student.email ?? "",
      bio: student.bio,
      skillsStr: student.skills.join(", "),
    });
    setIsAdding(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMsg("");
    try {
      const optimizedFile = await optimizeImageFile(file, "avatar");
      const formData = new FormData();
      formData.append("file", optimizedFile);
      formData.append("kind", "avatar");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Gagal mengunggah foto avatar.");
        return;
      }
      setNewStudent((prev) => ({ ...prev, avatar: data.url }));
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi saat mengunggah foto.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");

    const skills = newStudent.skillsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        const res = await fetch(`/api/students/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newStudent.name,
            entryYear: Number(newStudent.entryYear),
            avatar: newStudent.avatar || null,
            email: newStudent.email || null,
            bio: newStudent.bio,
            skills,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || "Gagal memperbarui data siswa.");
          return;
        }
        setStudents((prev) => prev.map((s) => (s.id === editingId ? data.student : s)));
        handleCancel();
        setIsAdding(false);
      } else {
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newStudent.name,
            entryYear: Number(newStudent.entryYear),
            avatar: newStudent.avatar || null,
            email: newStudent.email || null,
            bio: newStudent.bio,
            skills,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || "Gagal menyimpan data siswa.");
          return;
        }
        setStudents((prev) => [data.student, ...prev]);
        handleCancel();
        setIsAdding(false);
      }
    } catch {
      setErrorMsg("Gagal menghubungi server.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus siswa ini?")) return;
    setIsDeletingId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.id !== id));
      } else {
        setErrorMsg("Gagal menghapus data siswa.");
      }
    } catch {
      setErrorMsg("Gagal menghubungi server.");
    } finally {
      setIsDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
            Direktori & Angkatan
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Data Siswa
          </h1>
          <p className="text-sm text-muted-foreground">
            Tingkat kelas dan status alumni dihitung otomatis berdasarkan Tahun Masuk (Angkatan).
          </p>
        </div>

        <Button
          onClick={() => {
            if (isAdding) {
              handleCancel();
              setIsAdding(false);
            } else {
              setIsAdding(true);
            }
          }}
          className="h-10 rounded-full bg-primary px-5 text-primary-foreground"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          {isAdding ? (editingId ? "Batal Edit" : "Batal Tambah") : "Tambah Siswa Baru"}
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
          {errorMsg}
        </div>
      )}

      {isAdding && (
        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <form
            onSubmit={handleAddStudent}
            className="space-y-4 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]"
          >
          <h3 className="font-heading font-semibold text-base text-foreground">
            {editingId ? "Edit Data Siswa" : "Tambah Data Siswa PPLG"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">
                Nama Lengkap Siswa *
              </Label>
              <Input
                required
                placeholder="Contoh: Rian Hidayat"
                value={newStudent.name}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, name: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">
                Tahun Masuk (Angkatan) *
              </Label>
              <Input
                type="number"
                required
                placeholder="2024"
                value={newStudent.entryYear}
                onChange={(e) =>
                  setNewStudent({
                    ...newStudent,
                    entryYear: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-student-avatar" className="text-xs font-medium">
              Foto Profil / Avatar (Opsional)
            </Label>
            <div className="flex flex-wrap items-center gap-3">
              {newStudent.avatar && (
                <div className="relative h-12 w-12 overflow-hidden rounded-full border border-border bg-secondary shrink-0">
                  <Image
                    src={newStudent.avatar}
                    alt={newStudent.name || "Preview avatar"}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {isUploading ? "Mengunggah..." : "Upload Foto (Auto WebP)"}
                <input
                  id="admin-student-avatar"
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
              {newStudent.avatar && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setNewStudent({ ...newStudent, avatar: "" })}
                  aria-label="Hapus foto avatar"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">
              Email Siswa (opsional, untuk tautkan akun login)
            </Label>
            <Input
              type="email"
              placeholder="Contoh: siswa@smkn2solo.sch.id"
              value={newStudent.email}
              onChange={(e) =>
                setNewStudent({ ...newStudent, email: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">Bio Singkat</Label>
            <Input
              placeholder="Contoh: Full-Stack Developer fokus Next.js dan PostgreSQL"
              value={newStudent.bio}
              onChange={(e) =>
                setNewStudent({ ...newStudent, bio: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">
              Keahlian / Skills (Pisahkan dengan Koma)
            </Label>
            <Input
              placeholder="Next.js, Figma, React Native, TypeScript"
              value={newStudent.skillsStr}
              onChange={(e) =>
                setNewStudent({ ...newStudent, skillsStr: e.target.value })
              }
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-full px-5"
              onClick={() => {
                handleCancel();
                setIsAdding(false);
              }}
            >
              {editingId ? "Batal Edit" : "Batal"}
            </Button>
            <Button
              type="submit"
              className="rounded-full bg-primary px-6 text-primary-foreground"
              disabled={isSaving}
            >
              {isSaving ? "Menyimpan..." : editingId ? "Update Data Siswa" : "Simpan Data Siswa"}
            </Button>
          </div>
          </form>
        </div>
      )}

      <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
        <div className="space-y-4 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Daftar Talenta Siswa ({students.length})
            </h3>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                placeholder="Cari nama atau skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full sm:w-52 text-xs"
              />
              <div className="flex flex-wrap items-center gap-1">
                {["Semua", "Kelas X", "Kelas XI", "Kelas XII", "Alumni"].map(
                  (cls) => (
                    <Button
                      key={cls}
                      type="button"
                      variant={classFilter === cls ? "default" : "outline"}
                      size="sm"
                      onClick={() => setClassFilter(cls)}
                      className="h-8 rounded-full px-3 text-xs"
                    >
                      {cls}
                    </Button>
                  )
                )}
              </div>
            </div>
          </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Memuat data siswa...
          </div>
        ) : students.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Belum ada data siswa. Klik “Tambah Siswa Baru” untuk membuat.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {students
              .filter((std) => {
                const classInfo = calculateStudentClass(std.entryYear);
                const q = searchQuery.trim().toLowerCase();
                const matchesQuery =
                  !q ||
                  std.name.toLowerCase().includes(q) ||
                  std.skills.some((sk) => sk.toLowerCase().includes(q));
                const matchesClass =
                  classFilter === "Semua" ||
                  classInfo.label.startsWith(classFilter);
                return matchesQuery && matchesClass;
              })
              .map((std) => {
              const classInfo = calculateStudentClass(std.entryYear);
              return (
                <div
                  key={std.id}
                  className="p-4 rounded-lg bg-background border border-border flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border bg-secondary flex items-center justify-center font-heading font-semibold text-primary">
                      {std.avatar ? (
                        <Image
                          src={std.avatar}
                          alt={std.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        std.name.substring(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="font-heading font-semibold text-sm text-foreground">
                        {std.name}
                      </div>
                      <div className="text-muted-foreground">
                        Tahun Masuk: {std.entryYear}
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {std.skills.map((sk, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-secondary text-primary font-medium text-[10px]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-full border text-[11px] font-medium inline-block ${
                        classInfo.isAlumni
                          ? "bg-secondary text-muted-foreground border-border"
                          : "bg-secondary text-primary border-primary/20"
                      }`}
                    >
                      {classInfo.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(std)}
                        className="shrink-0 rounded-full"
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(std.id)}
                        disabled={isDeletingId === std.id}
                        className="shrink-0 rounded-full"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        {isDeletingId === std.id ? "Menghapus..." : "Hapus"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
