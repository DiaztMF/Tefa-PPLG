import type { Metadata } from "next";
import { getNews } from "@/lib/db/queries";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { NewsCatalogue } from "@/components/news/news-catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita & Rilis Studio TeFa",
  description:
    "Kabar terbaru, rilis proyek, dan kegiatan Teaching Factory PPLG SMK Negeri 2 Surakarta.",
  alternates: {
    canonical: "/news",
  },
  openGraph: {
    title: "Berita & Rilis Studio TeFa",
    description:
      "Kabar terbaru, rilis proyek, dan kegiatan Teaching Factory PPLG SMK Negeri 2 Surakarta.",
    url: "/news",
  },
};

export default async function NewsListPage() {
  const articles = await getNews();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      <Navbar />
      <NewsCatalogue articles={articles} />
      <Footer />
    </div>
  );
}
