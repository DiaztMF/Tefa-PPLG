"use client";

import { useEffect, useState } from "react";
import type { BriefItem } from "@/lib/db/queries";
import { PhoneCall, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = ["Baru", "Diproses", "Selesai"];

export default function AdminBriefsPage() {
  const [briefList, setBriefList] = useState<BriefItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");

  useEffect(() => {
    fetch("/api/brief")
      .then((r) => r.json())
      .then((data) => setBriefList(data.briefs || []))
      .catch(() => setErrorMsg("Gagal memuat inbound brief."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    const previous = briefList.find((item) => item.id === id)?.status;
    setErrorMsg("");
    setUpdatingId(id);
    setBriefList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    try {
      const res = await fetch("/api/brief", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("failed");
    } catch {
      if (previous) {
        setBriefList((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: previous } : item))
        );
      }
      setErrorMsg("Gagal memperbarui status brief.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2.5">
        <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
          Lead Generation
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Inbound Briefs
        </h1>
        <p className="text-sm text-muted-foreground">
          Daftar formulir brief masuk dari calon klien/UMKM/DUDI yang tersimpan di database.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
          {errorMsg}
        </div>
      )}

      <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
        <div className="space-y-5 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Daftar Inbound Brief ({briefList.length})
            </h3>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                placeholder="Cari nama, instansi, atau layanan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full sm:w-56 text-xs"
              />
              <div className="flex flex-wrap items-center gap-1">
                {["Semua", ...STATUS_OPTIONS].map((status) => (
                  <Button
                    key={status}
                    type="button"
                    variant={statusFilter === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter(status)}
                    className="h-8 rounded-full px-3 text-xs"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Memuat inbound brief...
          </div>
        ) : briefList.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Belum ada brief masuk dari calon klien.
          </div>
        ) : (
          <div className="space-y-4">
            {briefList
              .filter((b) => {
                const matchesStatus =
                  statusFilter === "Semua" || b.status === statusFilter;
                const q = searchQuery.trim().toLowerCase();
                const matchesQuery =
                  !q ||
                  b.name.toLowerCase().includes(q) ||
                  b.org.toLowerCase().includes(q) ||
                  b.service.toLowerCase().includes(q) ||
                  b.briefText.toLowerCase().includes(q);
                return matchesStatus && matchesQuery;
              })
              .map((brief) => (
              <div
                key={brief.id}
                className="p-5 rounded-xl bg-background border border-border space-y-3 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-semibold text-sm text-foreground">
                      {brief.name}
                    </span>
                    <span className="text-muted-foreground">({brief.org})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {brief.createdAt}
                    </span>
                    <Select
                      value={brief.status}
                      disabled={updatingId === brief.id}
                      onValueChange={(val) => handleStatusChange(brief.id, val)}
                    >
                      <SelectTrigger
                        className="h-7 w-28 text-xs"
                        aria-label={`Status brief ${brief.name}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                  <div>
                    <strong>Layanan:</strong> {brief.service}
                  </div>
                  <div>
                    <strong>Estimasi Budget:</strong> {brief.budget}
                  </div>
                  <div>
                    <strong>WhatsApp:</strong> {brief.whatsapp}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-card border border-border text-foreground leading-relaxed">
                  <strong>Briefing:</strong> {brief.briefText}
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    asChild
                    size="sm"
                    className="rounded-full bg-emerald-600 px-4 text-xs text-white hover:bg-emerald-700"
                  >
                    <a
                      href={`https://wa.me/${brief.whatsapp.replace(/^0/, "62")}?text=Halo%20${encodeURIComponent(brief.name)},%20kami%20dari%20Tim%20TeFa%20PPLG...`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <PhoneCall className="w-3.5 h-3.5 mr-1.5" /> Hubungi via
                      WhatsApp
                    </a>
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
