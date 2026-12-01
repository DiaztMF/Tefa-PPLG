import type { Metadata } from "next";
import { getProjects } from "@/lib/db/queries";
import { ShowcaseCatalogue } from "@/components/showcase/showcase-catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Portofolio & Showcase",
  description:
    "Arsip lengkap proyek perangkat lunak industri karya siswa Teaching Factory PPLG SMK Negeri 2 Surakarta.",
  alternates: {
    canonical: "/showcase",
  },
  openGraph: {
    title: "Katalog Portofolio & Showcase",
    description:
      "Arsip lengkap proyek perangkat lunak industri karya siswa Teaching Factory PPLG SMK Negeri 2 Surakarta.",
    url: "/showcase",
  },
};

export default async function ShowcasePage() {
  const projects = await getProjects("approved");
  return <ShowcaseCatalogue projects={projects} />;
}
