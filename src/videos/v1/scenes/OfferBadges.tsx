// S1 (split): "NEW OFFER" on অফার, "DISCOUNT" on ডিসকাউন্ট.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix, ramp } from "../../../components/anim";
import { Badge } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { At, FocusGlow, SplitBox } from "./common";

export const OfferBadges: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const a = enter(frame, cueAt(scene, "offerBadge"), fps, "bouncy");
  const b = enter(frame, cueAt(scene, "discountBadge"), fps, "bouncy");
  const glow = ramp(frame, 0, 30);
  return (
    <SplitBox>
      <FocusGlow x={540} y={470} t={glow * (1 - out)} />
      <At x={500 + breathe(frame, 1, 3)} y={360 + breathe(frame, 3, 5)}
        style={{ opacity: a * (1 - out), transform: `translateY(${mix(70, 0, a) - out * 40}px) scale(${mix(0.6, 1, a)}) rotate(${mix(-16, 0, a)}deg)` }}>
        <Badge title="NEW OFFER" sub="Coming soon" icon="tag" rotate={-6} fontSize={76} />
      </At>
      <At x={590 + breathe(frame, 5, 3)} y={630 + breathe(frame, 7, 5)}
        style={{ opacity: b * (1 - out), transform: `translateY(${mix(70, 0, b) - out * 40}px) scale(${mix(0.6, 1, b)}) rotate(${mix(14, 0, b)}deg)` }}>
        <Badge variant="white" title="DISCOUNT" sub="Just added" icon="percent" rotate={4} star fontSize={76} />
      </At>
    </SplitBox>
  );
};
