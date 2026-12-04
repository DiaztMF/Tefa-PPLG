import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const appName =
    process.env.NEXT_PUBLIC_APP_NAME || "TeFa PPLG SMKN 2 Surakarta";
  const schoolName =
    process.env.NEXT_PUBLIC_SCHOOL_NAME || "SMK Negeri 2 Surakarta";

  return {
    name: appName,
    short_name: "TeFa PPLG",
    description: `Portal resmi portofolio karya siswa dan pemesanan layanan perangkat lunak Teaching Factory PPLG ${schoolName}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#136AD5",
    lang: "id",
    icons: [
      {
        src: "/icon.png",
        sizes: "64x64",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
