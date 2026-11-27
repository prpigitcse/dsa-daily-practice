import { ImageResponse } from "next/og";

export const alt = "Algorithm Logbook — Daily DSA Practice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 96px",
          background: "#10131c",
          color: "#f5f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ color: "#91a7ff", fontSize: 28, marginBottom: 24 }}>
          ALGORITHM LOGBOOK
        </div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>
          Daily DSA Practice
        </div>
        <div style={{ color: "#c0c5d2", fontSize: 32, marginTop: 26 }}>
          Coding problems · Python solutions · Clear explanations
        </div>
        <div style={{ color: "#8992a5", fontSize: 24, marginTop: 54 }}>
          algo.ppradosh.com
        </div>
      </div>
    ),
    size,
  );
}
