import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Motisma — TCG Arena";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0F1923 0%, #1A2634 50%, #0F1923 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Decorative circles */}
        <div
          style={{
            position: "absolute",
            top: -80,
            right: -80,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "rgba(155, 127, 199, 0.1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -60,
            left: -60,
            width: 250,
            height: 250,
            borderRadius: "50%",
            background: "rgba(255, 107, 53, 0.08)",
          }}
        />

        {/* Logo placeholder */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 120,
            height: 120,
            borderRadius: 24,
            background: "linear-gradient(135deg, #FF6B35, #E55A2B)",
            marginBottom: 32,
            fontSize: 64,
          }}
        >
          🎴
        </div>

        {/* Title */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontSize: 64,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: -2,
            }}
          >
            Motisma
          </span>
          <span
            style={{
              fontSize: 64,
              fontWeight: 800,
              color: "#FF6B35",
              letterSpacing: -2,
            }}
          >
            TCG Arena
          </span>
        </div>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 24,
            color: "#8899A6",
            textAlign: "center",
            maxWidth: 700,
            lineHeight: 1.4,
          }}
        >
          Arbitre IA pour Pokemon TCG — Classement mondial Elo
        </p>

        {/* Stats bar */}
        <div
          style={{
            display: "flex",
            gap: 40,
            marginTop: 40,
            padding: "16px 40px",
            borderRadius: 16,
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          {[
            { label: "Bronze → Master", value: "6 Rangs" },
            { label: "Formats", value: "Standard · Expanded · GLC" },
            { label: "Mondial", value: "31+ Pays" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <span
                style={{ fontSize: 18, fontWeight: 700, color: "#FF6B35" }}
              >
                {s.value}
              </span>
              <span style={{ fontSize: 13, color: "#8899A6", marginTop: 4 }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p
          style={{
            position: "absolute",
            bottom: 24,
            fontSize: 14,
            color: "#8899A6",
            opacity: 0.6,
          }}
        >
          motisma.gg
        </p>
      </div>
    ),
    { ...size }
  );
}
