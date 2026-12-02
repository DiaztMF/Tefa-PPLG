import Link from "next/link";
import { ArrowLeft, PhoneCall } from "lucide-react";
import { getBriefByTrackingToken } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyTokenButton } from "@/components/client/copy-token-button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

const STATUS_STEPS = ["Baru", "Diproses", "Selesai"] as const;

export default async function ClientBriefPage({ params }: PageProps) {
  const { id } = await params;
  const brief = await getBriefByTrackingToken(id);

  const adminWhatsapp =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890";
  const waMessage = brief
    ? encodeURIComponent(
        `Halo Admin TeFa PPLG, saya ${brief.name} ingin menanyakan progres brief (${brief.service}) dengan kode tracking: ${id}`
      )
    : "";
  const waUrl = `https://wa.me/${adminWhatsapp.replace(/[^0-9]/g, "")}?text=${waMessage}`;

  const activeStepIndex = brief
    ? Math.max(
        0,
        STATUS_STEPS.findIndex(
          (step) => step.toLowerCase() === brief.status.toLowerCase()
        )
      )
    : 0;

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/client"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Portal Client
          </Link>
        </div>

        <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
          <div className="rounded-[calc(1.75rem-0.375rem)] bg-card p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8">
            {!brief ? (
              <div className="space-y-4 py-8 text-center">
                <h1 className="font-heading text-xl font-bold text-foreground">
                  Brief Tidak Ditemukan
                </h1>
                <p className="text-sm text-muted-foreground">
                  Pastikan kode tracking yang Anda masukkan sudah benar.
                </p>
                <Button asChild size="sm" className="rounded-full px-5">
                  <Link href="/client">Coba Lagi</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
                      Status Pengajuan
                    </span>
                    <h1 className="font-heading text-2xl font-bold text-foreground">
                      {brief.name}
                    </h1>
                    {brief.org !== "-" && (
                      <p className="text-xs text-muted-foreground">{brief.org}</p>
                    )}
                  </div>
                  <Badge
                    className="w-fit rounded-full px-3 py-1"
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

                <div className="grid grid-cols-3 gap-2">
                  {STATUS_STEPS.map((step, index) => {
                    const reached = index <= activeStepIndex;
                    return (
                      <div key={step} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            reached ? "bg-primary" : "bg-muted"
                          }`}
                        />
                        <p
                          className={`text-[11px] font-medium ${
                            reached
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Layanan
                    </p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {brief.service}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Estimasi Budget
                    </p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {brief.budget}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      No. WhatsApp
                    </p>
                    <p className="mt-1 text-sm font-medium tabular-nums text-foreground">
                      {brief.whatsapp}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Tanggal Kirim
                    </p>
                    <p className="mt-1 text-sm font-medium tabular-nums text-foreground">
                      {brief.createdAt}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-border pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Ringkasan Kebutuhan
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                    {brief.briefText}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>Kode Tracking:</span>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                      {id}
                    </code>
                    <CopyTokenButton token={id} />
                  </div>
                  <Button
                    asChild
                    className="rounded-full bg-emerald-600 px-5 text-white hover:bg-emerald-700"
                  >
                    <a href={waUrl} target="_blank" rel="noreferrer">
                      <PhoneCall className="mr-2 h-4 w-4" />
                      Hubungi Tim TeFa
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
