import { ImageResponse } from "next/og";

export const alt = "TeFa PPLG — SMK Negeri 2 Surakarta";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const schoolName =
    process.env.NEXT_PUBLIC_SCHOOL_NAME || "SMK Negeri 2 Surakarta";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#F8FAFC",
          backgroundImage:
            "radial-gradient(#CBD5E1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          color: "#0F172A",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "22px",
            fontWeight: 700,
            color: "#136AD5",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          <span>Teaching Factory PPLG</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "#0F172A",
            }}
          >
            {`Solusi Perangkat Lunak Industri Karya Talenta ${schoolName}`}
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#475569",
            }}
          >
            Portofolio karya siswa & layanan pengembangan aplikasi web, mobile,
            dan UI/UX.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #E2E8F0",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#64748B",
          }}
        >
          <span>{schoolName}</span>
          <span style={{ color: "#136AD5", fontWeight: 700 }}>
            Portal Showcase & Project Brief
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
