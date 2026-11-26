import { ImageResponse } from "next/og";

interface OgCardProps {
  badge: string;
  title: string;
  subtitle: string;
  verifiedAt: string;
}

export function renderAtlasOgImage({ badge, title, subtitle, verifiedAt }: OgCardProps) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          color: "#f4f4f5",
          padding: "56px 64px",
          border: "1px solid #27272a",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                border: "2px solid #34d399",
                backgroundColor: "rgba(16, 185, 129, 0.14)",
                color: "#34d399",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
                marginRight: "16px",
              }}
            >
              SB
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "24px", fontWeight: 700, color: "#ffffff" }}>
                StackBreakEven
              </span>
              <span style={{ fontSize: "15px", color: "#a1a1aa" }}>stackbreakeven.com</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              backgroundColor: "rgba(56, 189, 248, 0.12)",
              color: "#7dd3fc",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            {badge}
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "1040px" }}>
          <div
            style={{
              fontSize: "48px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#ffffff",
              marginBottom: "20px",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#a1a1aa",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom Metadata */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272a",
            paddingTop: "22px",
            fontSize: "18px",
          }}
        >
          <span style={{ color: "#34d399", fontWeight: 600 }}>
            Deterministic TypeScript + Zod Billing Engine
          </span>
          <span style={{ color: "#a1a1aa" }}>Rate Cards Verified {verifiedAt}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
