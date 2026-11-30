import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { theme } from "../theme";

// Verifies the toolchain renders (fonts, springs). Safe to delete once real work starts.
const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin"] });

export const SmokeTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: theme.spring.smooth });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 20%, ${theme.colors.bgAlt}, ${theme.colors.bg})`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 120, letterSpacing: "-0.03em", color: theme.colors.text, opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.9 + s * 0.1})` }}>
        Ready.
      </div>
    </AbsoluteFill>
  );
};
