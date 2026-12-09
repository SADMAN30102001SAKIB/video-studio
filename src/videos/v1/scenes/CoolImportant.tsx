// S6 (split): the Announcement card with "COOL FEATURE" (on কুল) and "IMPORTANT" (on ইম্পর্ট্যান্ট) badges.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix } from "../../../components/anim";
import { Badge } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { AnnouncementCardUI, At, FocusGlow, SplitBox } from "./common";

export const CoolImportant: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const c = enter(frame, cueAt(scene, "card"), fps, "smooth");
  const a = enter(frame, cueAt(scene, "coolBadge"), fps, "bouncy");
  const b = enter(frame, cueAt(scene, "importantBadge"), fps, "bouncy");
  return (
    <SplitBox>
      <FocusGlow x={540} y={470} t={c * (1 - out)} />
      <At x={540} y={470 + breathe(frame, 1, 4)} style={{ opacity: c * (1 - out), transform: `translateY(${mix(90, 0, c) - out * 40}px) scale(${mix(0.85, 0.94, c)})` }}>
        <AnnouncementCardUI />
      </At>
      <At x={360 + breathe(frame, 3, 3)} y={250} style={{ opacity: a * (1 - out), transform: `scale(${mix(0.4, 1, a)}) rotate(${mix(-20, 0, a)}deg) translateY(${-out * 30}px)` }}>
        <Badge title="COOL FEATURE" rotate={-7} fontSize={58} />
      </At>
      <At x={700 + breathe(frame, 6, 3)} y={700} style={{ opacity: b * (1 - out), transform: `scale(${mix(0.4, 1, b)}) rotate(${mix(18, 0, b)}deg) translateY(${-out * 30}px)` }}>
        <Badge variant="white" title="IMPORTANT" rotate={5} star fontSize={58} />
      </At>
    </SplitBox>
  );
};
