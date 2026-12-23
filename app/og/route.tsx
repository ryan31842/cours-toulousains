import { ImageResponse } from "next/og";
import { PRICE_LABEL } from "@/lib/constants";
import { SITE_NAME } from "@/lib/seo";

const SIZE = { width: 1200, height: 630 };

export async function GET() {
  const response = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: "linear-gradient(135deg, #22132e 0%, #3b2450 58%, #5a3a78 100%)",
          color: "#fffdfa",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-130px",
            top: "-150px",
            width: "470px",
            height: "470px",
            borderRadius: "50%",
            background: "rgba(243, 201, 105, 0.24)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "-110px",
            bottom: "-170px",
            width: "430px",
            height: "430px",
            borderRadius: "50%",
            background: "rgba(229, 106, 65, 0.32)",
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "18px", position: "relative" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "18px",
              background: "#e56a41",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "40px",
              fontWeight: 700,
              color: "#fffdfa",
            }}
          >
            C
          </div>
          <div style={{ display: "flex", fontSize: "36px", fontWeight: 700, letterSpacing: "-0.02em" }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", position: "relative" }}>
          <div
            style={{
              display: "flex",
              width: "430px",
              justifyContent: "center",
              padding: "10px 18px",
              borderRadius: "999px",
              background: "#f3c969",
              color: "#271734",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            {`${PRICE_LABEL} l'heure, tout compris`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              maxWidth: "940px",
            }}
          >
            Le bon prof, tout près de chez vous.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            fontSize: "26px",
            color: "rgba(255, 253, 250, 0.8)",
          }}
        >
          <div style={{ display: "flex" }}>Cours particuliers à Toulouse · À domicile ou en visio</div>
          <div style={{ display: "flex", color: "#f3c969", fontWeight: 700 }}>Choisissez votre prof</div>
        </div>
      </div>
    ),
    SIZE,
  );
  response.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, immutable");
  return response;
}
