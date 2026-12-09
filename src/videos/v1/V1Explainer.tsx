// Video 1 — talking-head + reference-style motion graphics explainer (Announcement feature).
// Everything is timed from data/speechTiming.json (built by tools/build_timing.py from plan.json).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ramp } from "../../components/anim";
import { GlowBackdrop, Grade, Grain, Vignette } from "../../components/Backdrop";
import { BrandProvider } from "../../components/brand";
import { AccentWipe, SfxTrack } from "../../components/ExplainerKit";
import { loadLocalFonts } from "../../components/Fonts";
import { SpeechCaptions } from "../../components/SpeechCaptions";
import { faceAt, type FaceTrack } from "../../components/faceTrack";
import { Stage } from "../../components/Stage";
import { TalkingHead } from "../../components/TalkingHead";
import { layoutValue, sceneAt, type Scene, type SpeechTiming } from "../../components/timing";
import { theme } from "../../theme";
import { v1Brand } from "./brand";
import faceJson from "./data/faceTrack.json";
import timingJson from "./data/speechTiming.json";
import { AnnouncementCard } from "./scenes/AnnouncementCard";
import { AnnouncementDemo } from "./scenes/AnnouncementDemo";
import { BookMeeting } from "./scenes/BookMeeting";
import { CoolImportant } from "./scenes/CoolImportant";
import { Ecosystem } from "./scenes/Ecosystem";
import { MissedAvailable } from "./scenes/MissedAvailable";
import { OfferBadges } from "./scenes/OfferBadges";
import { WebsiteVisitors } from "./scenes/WebsiteVisitors";

loadLocalFonts();

export const timing = timingJson as unknown as SpeechTiming;

/** Graphics that live in the graphics area (top half in split, full frame in graphics mode). */
const GRAPHICS: Record<string, React.FC<{ scene: Scene }>> = {
  OfferBadges, WebsiteVisitors, AnnouncementCard, AnnouncementDemo, CoolImportant, MissedAvailable, Ecosystem,
};
/** Graphics drawn on top of the speaker (full-face scenes). */
const OVERLAYS: Record<string, React.FC<{ scene: Scene }>> = { BookMeeting };

// per-layout parameters (design px)
const PANEL_TOP = { split: 960, face: 0, graphics: 1920 }; // top edge of the speaker panel
const CAPTION_Y = { split: 905, face: 1480, graphics: 1500 }; // caption line centre

export type V1Props = { videoSrc: string };

export const V1Explainer: React.FC<V1Props> = ({ videoSrc }) => {
  const frame = useCurrentFrame();
  const { scenes, transitionFrames: tf } = timing;
  const panelTop = layoutValue(frame, scenes, tf, PANEL_TOP);
  const captionY = layoutValue(frame, scenes, tf, CAPTION_Y);
  const sc = scenes[sceneAt(scenes, frame)];
  // slow push-in while the speaker is full frame; eases back as the panel shrinks
  const faceness = Math.max(0, 1 - panelTop / 960);
  const zoom = 1 + 0.05 * faceness * (sc.mode === "face" ? ramp(frame, sc.startFrame, sc.endFrame, theme.ease.inOut) : 1);
  const face = faceAt(faceJson as FaceTrack, frame);
  const wipes = scenes.filter((s) => s.transition === "wipe");
  return (
    <BrandProvider brand={v1Brand}>
      <Stage>
        <GlowBackdrop />
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${Math.max(0, 1920 - panelTop)}px 0)` }}>
          {scenes.map((s) => {
            const G = GRAPHICS[s.graphic];
            return G ? (
              <Sequence key={s.id} from={s.startFrame} durationInFrames={s.endFrame - s.startFrame} name={`${s.id} ${s.graphic}`}>
                <G scene={s} />
              </Sequence>
            ) : null;
          })}
        </AbsoluteFill>
        <TalkingHead src={videoSrc} panelTop={panelTop} zoom={zoom} faceX={face.x} faceY={face.y} />
        {scenes.map((s) => {
          const O = OVERLAYS[s.graphic];
          return O ? (
            <Sequence key={s.id} from={s.startFrame} durationInFrames={s.endFrame - s.startFrame} name={`${s.id} ${s.graphic}`}>
              <O scene={s} />
            </Sequence>
          ) : null;
        })}
        <Grade strength={0.08} />
        <SpeechCaptions phrases={timing.phrases} words={timing.words} y={captionY} shade={faceness} />
        {wipes.map((s) => <AccentWipe key={s.id} at={s.startFrame} />)}
        <Grain opacity={0.05} />
        <Vignette />
      </Stage>
      <Audio src={staticFile(timing.audio)} />
      <SfxTrack sfx={timing.sfx} />
    </BrandProvider>
  );
};
