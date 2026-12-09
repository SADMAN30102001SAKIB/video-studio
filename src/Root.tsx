import { Folder, Composition } from "remotion";
import { SmokeTest } from "./scenes/SmokeTest";

// Videos register themselves: every src/videos/v<n>/index.tsx default-exports a component
// that returns that video's <Composition>s (IDs prefixed V<n>-). Never list videos here —
// parallel chats would collide on this file.
// Sizes: Reels/Shorts/TikTok 1080x1920 · Feed 1080x1080 · YouTube 1920x1080
declare const require: {
  context(dir: string, deep: boolean, re: RegExp): { keys(): string[]; (key: string): { default: React.FC } };
};
const ctx = require.context("./videos", true, /^\.\/v\d+\/index\.tsx$/);
const videos = ctx
  .keys()
  .map((key) => ({ n: Number(key.match(/v(\d+)/)![1]), Comps: ctx(key).default }))
  .sort((a, b) => a.n - b.n);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SmokeTest" component={SmokeTest} durationInFrames={60} fps={30} width={1080} height={1920} />
    {videos.map(({ n, Comps }) => (
      <Folder key={n} name={`V${n}`}>
        <Comps />
      </Folder>
    ))}
  </>
);
