import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/db/queries";
import { ProjectDetailView } from "@/components/showcase/project-detail-view";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return { title: "Proyek Tidak Ditemukan" };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `/showcase/${project.id}`,
    },
    openGraph: {
      title: project.title,
      description: project.description,
      url: `/showcase/${project.id}`,
      type: "article",
      ...(project.imageUrl ? { images: [{ url: project.imageUrl }] } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: project.title,
        description: project.description,
        applicationCategory: project.category,
        url: `${baseUrl}/showcase/${project.id}`,
        ...(project.imageUrl ? { image: project.imageUrl } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Showcase",
            item: `${baseUrl}/showcase`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: `${baseUrl}/showcase/${project.id}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <ProjectDetailView project={project} />
    </>
  );
}
