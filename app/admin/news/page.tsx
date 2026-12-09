"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { NewsItem } from "@/lib/db/queries";
import { optimizeImageFile } from "@/lib/utils/optimize-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Calendar, User, Upload, X } from "lucide-react";

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    author: "",
    coverImage: "",
    content: "",
  });

  useEffect(() => {
    fetch("/api/news")
      .then((r) => r.json())
      .then((data) => setArticles(data.news || []))
      .catch(() => setErrorMsg("Gagal memuat berita."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleCancel = () => {
    setEditingId(null);
    setForm({ title: "", author: "", coverImage: "", content: "" });
  };

  const handleEdit = (article: NewsItem) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      author: article.author,
      coverImage: article.coverImage || "",
      content: article.content,
    });
    setIsAdding(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMsg("");
    try {
      const optimizedFile = await optimizeImageFile(file, "project");
      const formData = new FormData();
      formData.append("file", optimizedFile);
      formData.append("kind", "project");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Gagal mengunggah gambar cover berita.");
        return;
      }
      setForm((prev) => ({ ...prev, coverImage: data.url }));
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi saat mengunggah cover.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");
    try {
      if (editingId) {
        const res = await fetch(`/api/news/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setArticles((prev) => prev.map((a) => (a.id === editingId ? data.article : a)));
          handleCancel();
          setIsAdding(false);
        } else {
          setErrorMsg(data.error || "Gagal memperbarui berita.");
        }
      } else {
        const res = await fetch("/api/news", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setArticles([data.article, ...articles]);
          handleCancel();
          setIsAdding(false);
        } else {
          setErrorMsg(data.error || "Gagal menyimpan berita.");
        }
      }
    } catch {
      setErrorMsg("Gagal menghubungi server.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus artikel ini?")) return;
    setIsDeletingId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/news/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
      } else {
        setErrorMsg("Gagal menghapus berita.");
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
            Publikasi & Rilis
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Berita & Artikel TeFa
          </h1>
          <p className="text-sm text-muted-foreground">
            Publikasikan rilis proyek, kegiatan Teaching Factory, dan kolaborasi mitra DUDI.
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
          {isAdding ? (editingId ? "Batal Edit" : "Batal") : "Tulis Berita Baru"}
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
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]"
          >
          <h3 className="font-heading font-semibold text-base text-foreground">
            {editingId ? "Edit Berita & Artikel" : "Form Tulis Berita Baru"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Judul Artikel *</Label>
              <Input
                required
                placeholder="Contoh: Rilis Sistem Antrean Klinik Mitra"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Penulis</Label>
              <Input
                placeholder="Tim Studio TeFa PPLG"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="news-cover" className="text-xs font-medium">
              Banner / Thumbnail Berita (Opsional)
            </Label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {isUploading ? "Mengunggah..." : "Upload Gambar Cover"}
                <input
                  id="news-cover"
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={handleCoverUpload}
                  className="sr-only"
                />
              </label>
              <Input
                type="url"
                aria-label="URL Banner Berita"
                placeholder="Atau tempel URL gambar..."
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="flex-1"
              />
              {form.coverImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm({ ...form, coverImage: "" })}
                  aria-label="Hapus gambar cover"
                  className="shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {form.coverImage && (
              <div className="relative mt-2 h-40 w-full max-w-sm overflow-hidden rounded-lg border border-border bg-muted">
                <Image
                  src={form.coverImage}
                  alt="Preview cover berita"
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">Isi Berita *</Label>
            <Textarea
              required
              rows={5}
              placeholder="Tulis isi berita atau ringkasan rilis..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3">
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
              disabled={isSaving}
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              {isSaving ? "Menyimpan..." : editingId ? "Update Berita" : "Terbitkan Berita"}
            </Button>
          </div>
          </form>
        </div>
      )}

      <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
        <div className="space-y-4 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <h3 className="font-heading text-base font-semibold text-foreground">
            Daftar Artikel ({articles.length})
          </h3>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Memuat berita...
          </div>
        ) : articles.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Belum ada artikel. Klik “Tulis Berita Baru” untuk membuat.
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map((article) => (
              <div
                key={article.id}
                className="p-4 rounded-lg bg-background border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-start gap-4 max-w-2xl">
                  {article.coverImage && (
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-muted hidden sm:block">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                  <div className="font-heading font-semibold text-sm text-foreground">
                    {article.title}
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" /> {article.author}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {article.createdAt}
                    </span>
                  </div>
                  <p className="text-muted-foreground line-clamp-2">
                    {article.content}
                  </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(article)}
                    className="shrink-0 rounded-full"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(article.id)}
                    disabled={isDeletingId === article.id}
                    className="shrink-0 rounded-full"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    {isDeletingId === article.id ? "Menghapus..." : "Hapus"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
