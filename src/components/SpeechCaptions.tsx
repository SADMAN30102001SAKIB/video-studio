// Word-synced Bangla captions driven by speechTiming.json phrases.
// Spoken words turn white (keywords turn accent), upcoming words in the phrase stay dim — reference style.
// Animation is per WORD only (never per letter), so Bengali conjuncts are never broken.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { enter, mix } from "./anim";
import { useBrand } from "./brand";
import type { Phrase, Word } from "./timing";

export const SpeechCaptions: React.FC<{
  phrases: Phrase[];
  words: Word[];
  /** vertical centre of the caption line, in design px */
  y: number;
  fontSize?: number;
  maxWidth?: number;
  /** 0–1 soft dark shade behind the line (use over busy footage) */
  shade?: number;
}> = ({ phrases, words, y, fontSize = 66, maxWidth = 960, shade = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const idx = phrases.findIndex((p) => frame >= p.startFrame && frame < p.showUntilFrame);
  if (idx < 0) return null;
  const p = phrases[idx];
  const next = phrases[idx + 1];
  const gapToNext = next ? next.startFrame - p.showUntilFrame : 99;
  const inP = enter(frame, p.startFrame, fps, "snappy");
  // fade only when the phrase is followed by silence; in continuous speech it is replaced instantly
  const exitDur = gapToNext > 0 || !next ? 6 : 0;
  const out = exitDur
    ? interpolate(frame, [p.showUntilFrame - exitDur, p.showUntilFrame], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.in,
      })
    : 0;
  return (
    <div
      style={{
        position: "absolute", left: 0, right: 0, top: y, transform: "translateY(-50%)",
        display: "flex", justifyContent: "center", pointerEvents: "none",
      }}
    >
      {shade > 0 && (
        <div
          style={{
            position: "absolute", left: 40, right: 40, top: -70, bottom: -70, opacity: shade * inP * (1 - out),
            background: "radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0.25) 55%, transparent 100%)",
          }}
        />
      )}
      <div
        style={{
          position: "relative", maxWidth, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, rowGap: 2,
          opacity: inP * (1 - out),
          transform: `translateY(${mix(22, 0, inP) - out * 12}px) scale(${mix(0.96, 1, inP)})`,
          fontFamily: fonts.bangla, fontWeight: 700, fontSize, lineHeight: 1.32,
          textShadow: "0 3px 14px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.7)",
        }}
      >
        {p.words.map((wi) => {
          const w = words[wi - 1];
          const on = interpolate(frame, [w.startFrame - 1, w.startFrame + 4], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out,
          });
          const color = on > 0.5 ? (w.keyword ? colors.accent : colors.text) : colors.textDim;
          return (
            <span
              key={wi}
              style={{
                display: "inline-block", color,
                transform: `translateY(${mix(6, 0, on)}px)`,
                opacity: mix(0.85, 1, on),
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
