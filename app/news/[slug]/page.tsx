import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { getNews, getNewsBySlug, getStudents } from "@/lib/db/queries";
import {
  estimateReadingMinutes,
  getAuthorInitials,
  stripMarkdownImages,
} from "@/lib/utils/reading-time";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { ReadingProgress } from "@/components/news/reading-progress";
import { ShareArticleButton } from "@/components/news/share-article-button";
import { JsonLd } from "@/components/seo/json-ld";

export const revalidate = 60;

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) return { title: "Berita Tidak Ditemukan" };

  const description = stripMarkdownImages(article.content).slice(0, 150);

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
  const [article, allArticles, allStudents] = await Promise.all([
    getNewsBySlug(slug),
    getNews(),
    getStudents(),
  ]);

  if (!article) {
    notFound();
  }

  const authorStudent = allStudents.find(
    (s) => s.name.trim().toLowerCase() === article.author.trim().toLowerCase()
  );

  const relatedArticles = allArticles
    .filter((item) => item.slug !== article.slug)
    .slice(0, 2);

  const readingMinutes = estimateReadingMinutes(article.content);
  const blocks = article.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const plainSummary = stripMarkdownImages(article.content).slice(0, 150);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: article.title,
        description: plainSummary,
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
      <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
        <ReadingProgress />
        <Navbar />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 py-10 sm:py-14 px-4 sm:px-6 lg:px-8 outline-none"
        >
          <article className="max-w-3xl mx-auto space-y-8">
            <Link
              href="/news"
              className="inline-flex items-center text-xs font-medium text-muted-foreground hover:text-primary transition-colors gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali ke Daftar Berita
            </Link>

            <header className="space-y-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {article.createdAt}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {readingMinutes} menit baca
                </span>
              </div>

              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[40px] text-foreground leading-[1.18] tracking-tight text-balance">
                {article.title}
              </h1>

              {/* Editorial Byline */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-border/70">
                <div className="flex items-center gap-3">
                  {authorStudent?.avatar ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                      <Image
                        src={authorStudent.avatar}
                        alt={article.author}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-heading font-bold text-primary border border-border"
                    >
                      {getAuthorInitials(article.author)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {article.author}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Teaching Factory PPLG SMKN 2 Surakarta
                    </p>
                  </div>
                </div>

                <ShareArticleButton title={article.title} />
              </div>
            </header>

            {article.coverImage && (
              <div className="relative h-64 sm:h-96 w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-xs">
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

            {/* Optimal Reading Measure (65-72 chars) */}
            <div className="mx-auto max-w-[68ch] space-y-6 text-[17px] sm:text-[18px] leading-[1.78] text-slate-800">
              {blocks.map((block, index) => {
                const imageMatch = block.match(
                  /^!\[([^\]]*)\]\(((?:https?:\/\/|\/api\/media\/)[^\s)]+)\)$/
                );
                if (imageMatch) {
                  const [, caption, imageUrl] = imageMatch;
                  return (
                    <figure
                      key={index}
                      className="my-8 overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                    >
                      <div className="relative h-64 sm:h-80 w-full bg-muted">
                        <Image
                          src={imageUrl}
                          alt={caption || article.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 680px"
                          className="object-cover"
                        />
                      </div>
                      {caption && (
                        <figcaption className="px-4 py-3 text-xs text-muted-foreground border-t border-border/60 bg-muted/40">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }

                const lines = block
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                const isNumberedList =
                  lines.length > 1 && lines.every((l) => /^\d+\.\s+/.test(l));

                if (isNumberedList) {
                  return (
                    <ol
                      key={index}
                      className="space-y-3 rounded-2xl border border-border bg-card p-5 sm:p-6 list-decimal list-inside marker:font-semibold marker:text-primary"
                    >
                      {lines.map((line, lineIdx) => (
                        <li
                          key={lineIdx}
                          className="text-[16px] sm:text-[17px] leading-relaxed text-slate-800"
                        >
                          {line.replace(/^\d+\.\s+/, "")}
                        </li>
                      ))}
                    </ol>
                  );
                }

                return (
                  <p key={index} className="whitespace-pre-line">
                    {renderFormattedText(block)}
                  </p>
                );
              })}
            </div>

            {relatedArticles.length > 0 && (
              <section
                aria-labelledby="related-news-heading"
                className="pt-10 border-t border-border space-y-5"
              >
                <h2
                  id="related-news-heading"
                  className="font-heading text-xl font-semibold text-foreground"
                >
                  Baca Artikel Lainnya
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/news/${rel.slug}`}
                      className="group rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-3 hover:border-primary/40 hover:shadow-sm transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                          <span>{rel.createdAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {estimateReadingMinutes(rel.content)} menit baca
                          </span>
                        </div>
                        <h3 className="font-heading font-semibold text-base text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center text-xs font-medium text-primary gap-1">
                        Baca artikel
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>
        </main>

        <Footer />
      </div>
    </>
  );
}
