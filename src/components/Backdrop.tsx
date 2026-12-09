// Layer 1 (background glow) and layers 4–5 (grade, grain, vignette) for the explainer look.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useBrand } from "./brand";

/** Deep radial-gradient backdrop with two slowly drifting glows (never a flat colour). */
export const GlowBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  const d1 = Math.sin(frame / 90) * 60;
  const d2 = Math.cos(frame / 120) * 50;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 70% at 50% 0%, ${colors.bgTop} 0%, ${colors.bgMid} 45%, ${colors.bgBottom} 100%)`,
      }}
    >
      <div
        style={{
          position: "absolute", width: 1300, height: 1300, borderRadius: "50%", left: -110 + d1, top: -520,
          background: `radial-gradient(circle, ${colors.accent}22, transparent 62%)`, filter: "blur(40px)",
        }}
      />
      <div
        style={{
          position: "absolute", width: 1000, height: 1000, borderRadius: "50%", right: -420 - d2, bottom: 80,
          background: `radial-gradient(circle, ${colors.accentDeep}18, transparent 65%)`, filter: "blur(60px)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Unifies footage and graphics: a soft tint plus a top/bottom falloff. */
export const Grade: React.FC<{ strength?: number }> = ({ strength = 0.1 }) => {
  const { colors } = useBrand();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundColor: colors.bgTop, mixBlendMode: "soft-light", opacity: strength }} />
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 22%, transparent 70%, rgba(0,0,0,0.28))" }}
      />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity, mixBlendMode: "overlay",
      }}
    />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.28) 100%)" }}
  />
);
