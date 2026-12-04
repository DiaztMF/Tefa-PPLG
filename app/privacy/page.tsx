import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi pengelolaan data klien, brief proyek, dan profil talenta siswa pada portal Teaching Factory PPLG SMK Negeri 2 Surakarta.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Kebijakan Privasi",
    description:
      "Kebijakan privasi pengelolaan data klien, brief proyek, dan profil talenta siswa pada portal Teaching Factory PPLG SMK Negeri 2 Surakarta.",
    url: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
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
                Kebijakan Privasi
              </h1>
              <p className="text-xs text-muted-foreground">
                Berlaku untuk Portal Teaching Factory PPLG {schoolName}
              </p>
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-slate-900/[0.03] p-1.5 ring-1 ring-slate-900/[0.06]">
            <div className="space-y-6 rounded-[calc(1.75rem-0.375rem)] bg-card p-6 text-sm leading-relaxed text-muted-foreground shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_12px_32px_-16px_rgba(15,23,42,0.08)] sm:p-8">
              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  1. Data yang Kami Kumpulkan
                </h2>
                <p>
                  Saat Anda mengirimkan brief proyek atau mendaftar sebagai klien,
                  kami mengumpulkan nama, instansi/perusahaan, nomor WhatsApp,
                  alamat email, serta ringkasan kebutuhan proyek. Untuk akun siswa,
                  kami menyimpan data portofolio akademik yang dikelola bersama
                  instruktur TeFa PPLG {schoolName}.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  2. Penggunaan Data
                </h2>
                <p>
                  Informasi brief dan kontak hanya digunakan oleh tim Teaching
                  Factory PPLG untuk menindaklanjuti konsultasi proyek, menyusun
                  estimasi pengerjaan, dan memantau progres melalui kode tracking.
                  Kami tidak menjual atau membagikan data pribadi Anda kepada pihak
                  ketiga untuk keperluan iklan.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  3. Cookie &amp; Sesi Autentikasi
                </h2>
                <p>
                  Portal ini menggunakan cookie sesi yang diperlukan agar pengguna
                  (Admin, Siswa, dan Klien) tetap masuk secara aman saat mengakses
                  dashboard masing-masing.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  4. Penyimpanan Media &amp; Keamanan
                </h2>
                <p>
                  Gambar tangkapan layar proyek dan foto profil yang diunggah
                  disimpan pada layanan Object Storage yang aman. Kata sandi akun
                  disimpan dalam bentuk terenkripsi (hashed) dan tidak dapat dibaca
                  secara langsung.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  5. Kontak
                </h2>
                <p>
                  Untuk permintaan penghapusan data brief atau pertanyaan terkait
                  privasi, silakan hubungi kami melalui email{" "}
                  <a
                    href="mailto:info@smkn2solo.sch.id"
                    className="font-medium text-primary hover:underline"
                  >
                    info@smkn2solo.sch.id
                  </a>{" "}
                  atau telepon (0271) 714901.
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
