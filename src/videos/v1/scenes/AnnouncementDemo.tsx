// S5 (full graphics): illustrative flow — type an announcement, Publish, then every visitor sees
// a pop-up (on পপআপ) and a top banner (on ব্যানারে).
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix, ramp } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { BrowserFrame, Cursor, Icon, IconTile, UiCard } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { theme } from "../../../theme";
import { At, FocusGlow, StorePage, Toggle, Visitor } from "./common";

const MESSAGE = "New offer is live! Check it out.";

const Steps: React.FC<{ active: number; t: number }> = ({ active, t }) => {
  const { colors, fonts } = useBrand();
  const steps = ["Write", "Publish", "Everyone sees it"];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: t, transform: `translateY(${(1 - t) * -30}px)` }}>
      {steps.map((s, i) => {
        const on = i <= active;
        return (
          <React.Fragment key={s}>
            {i > 0 && <div style={{ width: 34, height: 3, borderRadius: 2, background: on ? colors.accent : "rgba(255,255,255,0.25)" }} />}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 24px", borderRadius: 40, fontFamily: fonts.display, fontWeight: 700, fontSize: 30, background: on ? colors.accent : "rgba(255,255,255,0.08)", color: on ? colors.cardText : "rgba(255,255,255,0.7)", border: on ? "none" : "2px solid rgba(255,255,255,0.18)", boxShadow: i === active ? `0 0 34px ${colors.glow}` : "none" }}>
              <span style={{ width: 34, height: 34, borderRadius: 17, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 22, background: on ? colors.cardText : "rgba(255,255,255,0.15)", color: on ? colors.accent : "#fff" }}>{i + 1}</span>
              {s}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const AnnouncementDemo: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const cComposer = cueAt(scene, "composer");
  const cType = cueAt(scene, "typing");
  const cPub = cueAt(scene, "publish");
  const cSite = cueAt(scene, "siteView");
  const cPopup = cueAt(scene, "popup");
  const cBanner = cueAt(scene, "banner");

  const active = frame >= cSite ? 2 : frame >= cPub ? 1 : 0;
  const stepsIn = enter(frame, cComposer, fps, "smooth");

  // composer phase
  const comp = enter(frame, cComposer + 4, fps, "smooth");
  const compOut = ramp(frame, cSite - 4, cSite + 10, theme.ease.in);
  const typed = Math.floor(interpolate(frame, [cType, cPub - 4], [0, MESSAGE.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = frame >= cType && frame < cPub && Math.floor(frame / 15) % 2 === 0;
  const cursorIn = ramp(frame, cPub - 26, cPub - 2, theme.ease.inOut);
  const press = interpolate(frame, [cPub, cPub + 3, cPub + 9], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const published = frame >= cPub + 3;

  // site phase
  const site = enter(frame, cSite + 6, fps, "smooth");
  const pop = enter(frame, cPopup, fps, "bouncy");
  const ban = enter(frame, cBanner, fps, "snappy");

  return (
    <>
      <FocusGlow x={540} y={760} size={1150} t={ramp(frame, 0, 24) * (1 - out)} />
      <At x={540} y={210} style={{ opacity: 1 - out }}>
        <Steps active={active} t={stepsIn} />
      </At>

      {compOut < 1 && (
        <At x={540} y={740 + breathe(frame, 1, 3)} style={{ opacity: comp * (1 - compOut), transform: `translateY(${mix(110, 0, comp) - compOut * 80}px) scale(${mix(0.88, 1, comp) - compOut * 0.08})` }}>
          <UiCard width={880} pad={40}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <IconTile name="megaphone" size={92} />
              <div>
                <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 50, color: colors.cardText, letterSpacing: -1 }}>Announcement</div>
                <div style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: 26, color: colors.cardMuted }}>New message for your store</div>
              </div>
            </div>
            <div style={{ marginTop: 30, fontFamily: fonts.display, fontWeight: 700, fontSize: 22, letterSpacing: 2.5, color: colors.cardMuted }}>MESSAGE</div>
            <div style={{ marginTop: 10, height: 96, borderRadius: 20, border: `3px solid ${frame >= cType && !published ? colors.accentDeep : "#DCE3D9"}`, background: "#F6F9F4", display: "flex", alignItems: "center", padding: "0 26px", fontFamily: fonts.display, fontWeight: 600, fontSize: 38, color: colors.cardText }}>
              {MESSAGE.slice(0, typed)}
              <span style={{ width: 3, height: 44, marginLeft: 4, background: caret ? colors.cardText : "transparent" }} />
            </div>
            {["Show as pop-up", "Show as top banner"].map((label, i) => (
              <div key={label} style={{ marginTop: i ? 14 : 28, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: fonts.display, fontWeight: 600, fontSize: 32, color: colors.cardText }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <Icon name={i ? "banner" : "popup"} size={36} color={colors.accentDeep} /> {label}
                </div>
                <Toggle on={1} />
              </div>
            ))}
            <div style={{ marginTop: 32, display: "flex", justifyContent: "flex-end" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "22px 44px", borderRadius: 22, background: published ? colors.good : colors.accent, fontFamily: fonts.display, fontWeight: 800, fontSize: 36, color: published ? "#fff" : colors.cardText, transform: `scale(${1 - press * 0.06})`, boxShadow: `0 0 ${30 + press * 40}px ${colors.glow}` }}>
                {published && <Icon name="check" size={34} color="#fff" stroke={3} />}
                {published ? "Published" : "Publish"}
              </div>
            </div>
          </UiCard>
          {cursorIn > 0 && <Cursor x={mix(900, 700, cursorIn)} y={mix(860, 640, cursorIn)} press={press} opacity={Math.min(1, cursorIn * 3)} />}
        </At>
      )}

      {site > 0.001 && (
        <At x={540} y={760 + breathe(frame, 4, 3)} style={{ opacity: site * (1 - out), transform: `translateY(${mix(120, 0, site) - out * 40}px) scale(${mix(0.86, 1, site)})` }}>
          <BrowserFrame width={880} height={760}>
            <StorePage t={1} heroLabel={false} />
            {/* top banner */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, transform: `translateY(${(ban - 1) * 80}px)`, opacity: Math.min(1, ban * 2), background: `linear-gradient(90deg, ${colors.accent}, ${colors.accentDeep})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: colors.cardText, boxShadow: "0 8px 20px rgba(0,0,0,0.2)" }}>
              <Icon name="megaphone" size={32} color={colors.cardText} stroke={2.4} /> {MESSAGE}
            </div>
            {/* pop-up */}
            <div style={{ position: "absolute", inset: 0, background: `rgba(3,13,6,${0.45 * pop})` }} />
            {pop > 0.001 && (
              <div style={{ position: "absolute", left: 140, right: 140, top: 190, opacity: Math.min(1, pop * 2), transform: `translateY(${mix(80, 0, pop)}px) scale(${mix(0.7, 1, pop)})` }}>
                <UiCard width={600} pad={36} style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <IconTile name="megaphone" size={96} />
                  <div style={{ marginTop: 18, fontFamily: fonts.display, fontWeight: 800, fontSize: 46, color: colors.cardText, letterSpacing: -1 }}>New offer is live!</div>
                  <div style={{ marginTop: 6, fontFamily: fonts.display, fontWeight: 500, fontSize: 28, color: colors.cardMuted }}>Check it out.</div>
                  <div style={{ marginTop: 22, padding: "16px 50px", borderRadius: 18, background: colors.accent, fontFamily: fonts.display, fontWeight: 800, fontSize: 30, color: colors.cardText }}>Shop now</div>
                </UiCard>
              </div>
            )}
          </BrowserFrame>
        </At>
      )}

      {[160, 330, 500, 670, 840].map((x, i) => {
        const p = enter(frame, cSite + 14 + i * 5, fps, "smooth");
        if (p <= 0.001) return null;
        return (
          <At key={x} x={x + 40} y={mix(1500, 1240, p) + breathe(frame, i, 3)} style={{ opacity: Math.min(1, p * 2) * (1 - out), transform: `scale(${mix(0.6, 0.9, p)})` }}>
            <Visitor />
          </At>
        );
      })}
    </>
  );
};
