// Loads the fonts downloaded by tools/fetch_fonts.py (public/fonts/fonts.json) — renders never hit the network.
// Call loadLocalFonts() once at module level in a video's main file.
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

type Face = { family: string; weight: number; unicodeRange: string; file: string };
let started = false;

export const loadLocalFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading local fonts");
  fetch(staticFile("fonts/fonts.json"))
    .then((r) => r.json() as Promise<Face[]>)
    .then((faces) =>
      Promise.all(
        faces.map(async (f) => {
          const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, {
            weight: String(f.weight),
            unicodeRange: f.unicodeRange,
          });
          await face.load();
          document.fonts.add(face);
        }),
      ),
    )
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err));
};
