import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNewsBySlug } from "@/lib/db/queries";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) return { title: "Berita Tidak Ditemukan" };

  const description = article.content.slice(0, 150);

  return {
    title: article.title,
    description,
    alternates: {
      canonical: `/news/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description,
      url: `/news/${article.slug}`,
      type: "article",
      ...(article.coverImage ? { images: [article.coverImage] } : {}),
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);

  if (!article) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: article.title,
        description: article.content.slice(0, 150),
        ...(article.coverImage ? { image: [article.coverImage] } : {}),
        datePublished: new Date(article.createdAt).toISOString(),
        url: `${baseUrl}/news/${article.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Berita",
            item: `${baseUrl}/news`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: `${baseUrl}/news/${article.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8 outline-none"
      >
      <article className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/news"
          className="inline-flex items-center text-xs font-medium text-muted-foreground hover:text-primary transition-colors gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Berita
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {article.createdAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {article.author}
            </span>
          </div>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-foreground leading-tight">
            {article.title}
          </h1>
        </header>

        {article.coverImage && (
          <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-2xl border border-border bg-muted">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
              priority
            />
          </div>
        )}

        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-line">
          {article.content}
        </div>
      </article>
    </main>
    </>
  );
}
