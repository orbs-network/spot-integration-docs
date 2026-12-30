import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const contentType = "image/png";
export const size = {
  height: 630,
  width: 1200,
};

const PRODUCTS = ["dPERPS", "dSPOT", "API and SDKs"] as const;

export default async function OpenGraphImage(): Promise<ImageResponse> {
  const [regular, bold, logo] = await Promise.all([
    readFile(path.join(process.cwd(), "public/fonts/montserrat-regular.ttf")),
    readFile(path.join(process.cwd(), "public/fonts/montserrat-extrabold.ttf")),
    readFile(path.join(process.cwd(), "public/orbs-logo.svg"), "base64"),
  ]);
  return new ImageResponse(
    <div
      style={{
        background: "#ffffff",
        borderTop: "12px solid #3346f2",
        color: "#121214",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Montserrat",
        height: "100%",
        justifyContent: "space-between",
        padding: "64px 80px",
        width: "100%",
      }}
    >
      <div style={{ alignItems: "center", display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: "0.18em" }}>
        <img alt="" height={56} src={`data:image/svg+xml;base64,${logo}`} style={{ marginRight: 20 }} width={56} />
        ORBS
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
          Orbs developer docs
        </div>
        <div style={{ color: "#6b6b73", display: "flex", fontSize: 32, lineHeight: 1.45, marginTop: 24 }}>
          {SITE_DESCRIPTION}
        </div>
      </div>
      <div style={{ color: "#3346f2", display: "flex", fontSize: 24, gap: 40 }}>
        {PRODUCTS.map((product) => <span key={product}>{product}</span>)}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Montserrat", data: regular, weight: 400, style: "normal" },
        { name: "Montserrat", data: bold, weight: 800, style: "normal" },
      ],
    },
  );
}
