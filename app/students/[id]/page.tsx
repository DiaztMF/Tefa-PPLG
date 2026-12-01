import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjects, getStudentById } from "@/lib/db/queries";
import { StudentProfileView } from "@/components/students/student-profile-view";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) {
    return { title: "Profil Siswa Tidak Ditemukan" };
  }

  const description =
    student.bio || `Portofolio digital ${student.name} — TeFa PPLG.`;

  return {
    title: student.name,
    description,
    alternates: {
      canonical: `/students/${student.id}`,
    },
    openGraph: {
      title: student.name,
      description,
      url: `/students/${student.id}`,
      type: "profile",
    },
  };
}

export default async function StudentProfilePage({ params }: PageProps) {
  const { id } = await params;
  const [student, allProjects] = await Promise.all([
    getStudentById(id),
    getProjects("approved"),
  ]);

  if (!student) {
    notFound();
  }

  const studentProjects = allProjects.filter((p) =>
    p.team.some((t) => t.studentId === student.id)
  );

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: student.name,
        description:
          student.bio || `Talenta siswa PPLG — ${student.name}.`,
        url: `${baseUrl}/students/${student.id}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Talenta",
            item: `${baseUrl}/students`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: student.name,
            item: `${baseUrl}/students/${student.id}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <StudentProfileView student={student} studentProjects={studentProjects} />
    </>
  );
}
