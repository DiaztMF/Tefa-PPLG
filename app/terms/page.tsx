import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan portal showcase, pengajuan proyek industri, dan hak kekayaan intelektual Teaching Factory PPLG SMK Negeri 2 Surakarta.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Syarat & Ketentuan",
    description:
      "Syarat dan ketentuan penggunaan portal showcase, pengajuan proyek industri, dan hak kekayaan intelektual Teaching Factory PPLG SMK Negeri 2 Surakarta.",
    url: "/terms",
  },
};

export default function TermsPage() {
  const schoolName =
    process.env.NEXT_PUBLIC_SCHOOL_NAME || "SMK Negeri 2 Surakarta";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 py-12 px-4 sm:px-6 lg:px-8 outline-none">
        <article className="mx-auto max-w-3xl space-y-8">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </Link>
            <div className="space-y-2">
              <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
                Dokumen Legal
              </span>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Syarat &amp; Ketentuan
              </h1>
              <p className="text-xs text-muted-foreground">
                Ketentuan layanan Teaching Factory PPLG {schoolName}
              </p>
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="space-y-6 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 text-sm leading-relaxed text-muted-foreground shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8">
              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  1. Ruang Lingkup Layanan
                </h2>
                <p>
                  Portal ini merupakan sarana resmi etalase karya siswa dan
                  pengajuan proyek perangkat lunak di bawah pembinaan Teaching
                  Factory (TeFa) jurusan PPLG {schoolName}.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  2. Pengajuan Brief &amp; Konsultasi
                </h2>
                <p>
                  Pengiriman brief melalui formulir portal bersifat pengajuan awal
                  dan tidak mengikat secara kontrak sebelum disepakati bersama
                  melalui komunikasi resmi dan dokumen perjanjian kerja sama dengan
                  pihak sekolah/TeFa.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  3. Hak Kekayaan Intelektual
                </h2>
                <p>
                  Seluruh karya portofolio yang ditampilkan di Showcase tetap
                  menjadi hak cipta tim pengembang siswa dan {schoolName}, kecuali
                  diatur lain dalam perjanjian tertulis dengan mitra klien pemesan.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  4. Etika Penggunaan Akun
                </h2>
                <p>
                  Pengguna akun Siswa dan Klien bertanggung jawab menjaga
                  kerahasiaan kata sandi masing-masing serta dilarang mengunggah
                  konten yang melanggar hukum, mengandung malware, atau melanggar
                  hak cipta pihak lain.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  5. Perubahan Ketentuan
                </h2>
                <p>
                  Tim TeFa PPLG {schoolName} dapat memperbarui syarat dan ketentuan
                  ini sewaktu-waktu sesuai kebutuhan operasional dan kurikulum
                  sekolah.
                </p>
              </section>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
