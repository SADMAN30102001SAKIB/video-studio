import { Composition } from "remotion";
import { SmokeTest } from "./scenes/SmokeTest";

// Each campaign video / cutdown is one <Composition>. Sizes:
// Reels/Shorts/TikTok 1080x1920 · Feed 1080x1080 · YouTube 1920x1080
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SmokeTest" component={SmokeTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
