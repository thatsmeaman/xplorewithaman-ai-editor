import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
type Props = { title: string; scenes: Array<{ text: string }> };
export const Documentary: React.FC<Props> = ({ title, scenes }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame % 90, [0, 12, 78, 90], [0, 1, 1, 0]);
  return <AbsoluteFill style={{ backgroundColor: "#101923", color: "white", justifyContent: "center", alignItems: "center", padding: 80 }}>
    <div style={{ fontSize: 68, fontWeight: 800, textAlign: "center", opacity }}>{title}</div>
    <div style={{ position: "absolute", bottom: 180, fontSize: 32, textAlign: "center" }}>
      {scenes[Math.floor(frame / 90) % Math.max(1, scenes.length)]?.text || "500 Stories That Changed the World"}
    </div>
  </AbsoluteFill>;
};
