"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Newspaper,
  Search,
  User,
} from "lucide-react";
import type { NewsItem } from "@/lib/db/queries";
import {
  estimateReadingMinutes,
  stripMarkdownImages,
} from "@/lib/utils/reading-time";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NewsCatalogueProps {
  articles: NewsItem[];
}

export function NewsCatalogue({ articles }: NewsCatalogueProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q)
    );
  }, [articles, searchQuery]);

  const [leadArticle, ...restArticles] = filteredArticles;

  return (
    <main id="main-content" tabIndex={-1} className="flex-1 py-12 outline-none">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-medium text-muted-foreground hover:text-primary transition-colors gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Jurnal &amp; Rilis TeFa
              </span>
              <h1 className="font-heading font-bold text-3xl sm:text-4xl text-foreground tracking-tight">
                Berita &amp; Artikel TeFa PPLG
              </h1>
              <p className="text-muted-foreground text-base max-w-2xl">
                Catatan rilis produk, kolaborasi mitra DUDI, dan perkembangan karya siswa SMKN 2 Surakarta.
              </p>
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="text"
                aria-label="Cari berita atau topik"
                placeholder="Cari berita atau penulis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-card"
              />
            </div>
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="p-12 rounded-2xl bg-card border border-border text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              {searchQuery
                ? "Tidak ada artikel yang cocok dengan pencarian Anda."
                : "Belum ada berita atau artikel yang diterbitkan."}
            </p>
            {searchQuery && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSearchQuery("")}
              >
                Reset Pencarian
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Lead Story (Editorial Hero Card) */}
            {leadArticle && (
              <article className="group rounded-2xl bg-card border border-border overflow-hidden shadow-xs hover:shadow-md transition-all">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-5 relative min-h-56 bg-gradient-to-br from-primary/10 via-secondary to-primary/5 border-b md:border-b-0 md:border-r border-border overflow-hidden flex items-center justify-center">
                    {leadArticle.coverImage ? (
                      <Image
                        src={leadArticle.coverImage}
                        alt={leadArticle.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                        priority
                      />
                    ) : (
                      <div className="p-8 text-center space-y-2">
                        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                          <Newspaper className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <p className="font-mono text-[11px] uppercase tracking-widest text-primary">
                          Sorotan Utama
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 font-medium text-primary">
                          Terbaru
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {leadArticle.createdAt}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {estimateReadingMinutes(leadArticle.content)} menit baca
                        </span>
                      </div>

                      <h2 className="font-heading font-bold text-2xl sm:text-3xl text-foreground leading-snug group-hover:text-primary transition-colors">
                        <Link href={`/news/${leadArticle.slug}`}>
                          {leadArticle.title}
                        </Link>
                      </h2>

                      <p className="text-sm sm:text-base text-muted-foreground line-clamp-3 leading-relaxed">
                        {stripMarkdownImages(leadArticle.content)}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <User className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        {leadArticle.author}
                      </span>
                      <Link
                        href={`/news/${leadArticle.slug}`}
                        className="inline-flex items-center font-medium text-primary hover:underline gap-1"
                      >
                        Baca Artikel
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Articles Grid */}
            {restArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restArticles.map((article) => (
                  <article
                    key={article.id}
                    className="group rounded-2xl bg-card border border-border overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
                  >
                    <div>
                      {article.coverImage && (
                        <div className="relative h-48 w-full bg-muted border-b border-border overflow-hidden">
                          <Image
                            src={article.coverImage}
                            alt={article.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 text-primary font-medium">
                            <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                            Rilis TeFa
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            {article.createdAt}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {estimateReadingMinutes(article.content)} menit baca
                          </span>
                        </div>
                        <h2 className="font-heading font-semibold text-xl text-foreground leading-snug group-hover:text-primary transition-colors">
                          <Link href={`/news/${article.slug}`}>
                            {article.title}
                          </Link>
                        </h2>
                        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {stripMarkdownImages(article.content)}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        {article.author}
                      </span>
                      <Link
                        href={`/news/${article.slug}`}
                        className="inline-flex items-center font-medium text-primary hover:underline gap-1"
                      >
                        Baca Selengkapnya
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Editorial CTA */}
        <div className="rounded-2xl border border-primary/20 bg-secondary/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-heading font-semibold text-lg text-foreground">
              Tertarik Berkolaborasi dengan TeFa PPLG?
            </h2>
            <p className="text-sm text-muted-foreground">
              Jelajahi portofolio aplikasi kami atau ajukan kebutuhan perangkat lunak usaha Anda.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/showcase">Lihat Showcase Karya</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
