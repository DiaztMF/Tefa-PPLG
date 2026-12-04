import type { Metadata, Viewport } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || "SMK Negeri 2 Surakarta";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#136AD5",
};

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: `TeFa PPLG — ${schoolName}`,
    template: `%s | TeFa PPLG ${schoolName}`,
  },
  description: `Saluran resmi portofolio karya siswa dan pemesanan layanan perangkat lunak Teaching Factory PPLG ${schoolName}.`,
  keywords: [
    "TeFa PPLG",
    schoolName,
    "Software House SMK",
    "Portofolio Siswa",
    "Showcase Software",
    "Web Development",
    "SMK Negeri 2 Surakarta",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: `TeFa PPLG ${schoolName}`,
    title: `TeFa PPLG — ${schoolName}`,
    description: `Saluran resmi portofolio karya siswa dan pemesanan layanan perangkat lunak Teaching Factory PPLG ${schoolName}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `TeFa PPLG — ${schoolName}`,
    description: `Saluran resmi portofolio karya siswa dan pemesanan layanan perangkat lunak Teaching Factory PPLG ${schoolName}.`,
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn("antialiased", inter.variable, geist.variable)}
    >
      <body className="bg-background text-foreground font-sans antialiased min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
        >
          Langsung ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
