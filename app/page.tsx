import { getProjects } from "@/lib/db/queries";
import { HomeClient } from "@/components/landing/home-client";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

export default async function Home() {
  const projects = await getProjects("approved");
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const schoolName =
    process.env.NEXT_PUBLIC_SCHOOL_NAME || "SMK Negeri 2 Surakarta";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        name: `TeFa PPLG ${schoolName}`,
        url: baseUrl,
        description: `Teaching Factory PPLG ${schoolName} — Showcase karya siswa dan layanan pengembangan perangkat lunak.`,
      },
      {
        "@type": "WebSite",
        name: `TeFa PPLG — ${schoolName}`,
        url: baseUrl,
        inLanguage: "id-ID",
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <HomeClient featuredProjects={projects.slice(0, 3)} />
    </>
  );
}
