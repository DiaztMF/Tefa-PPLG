import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/db/queries";
import { ProjectDetailView } from "@/components/showcase/project-detail-view";
import { JsonLd } from "@/components/seo/json-ld";

export const revalidate = 60;

async function checkCanEmbedLiveUrl(liveUrl?: string): Promise<boolean> {
  if (!liveUrl || (!liveUrl.startsWith("http://") && !liveUrl.startsWith("https://"))) {
    return false;
  }

  try {
    const res = await fetch(liveUrl, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(2500),
    });

    const xfo = (res.headers.get("x-frame-options") || "").toLowerCase();
    if (xfo.includes("deny") || xfo.includes("sameorigin")) {
      return false;
    }

    const csp = (res.headers.get("content-security-policy") || "").toLowerCase();
    const frameAncestorsMatch = csp.match(/frame-ancestors\s+([^;]+)/);
    if (frameAncestorsMatch) {
      const directive = frameAncestorsMatch[1].trim();
      if (directive === "'none'" || directive === "'self'") {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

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

  const canEmbedLiveUrl = await checkCanEmbedLiveUrl(project.liveUrl);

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
      <ProjectDetailView project={project} canEmbedLiveUrl={canEmbedLiveUrl} />
    </>
  );
}
