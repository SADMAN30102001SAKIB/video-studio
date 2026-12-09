// Video 1 look, taken from the reference reel: deep green radial backdrop, lime accent, white UI cards.
import { defaultBrand, type Brand } from "../../components/brand";

export const v1Brand: Brand = {
  ...defaultBrand,
  colors: {
    ...defaultBrand.colors,
    bgTop: "#0F4A1F",
    bgMid: "#0B2A12",
    bgBottom: "#030D06",
    accent: "#B5F04F", // lime — captions keywords, badges, buttons
    accentDeep: "#62BC37",
  },
  fonts: { bangla: "Hind Siliguri", display: "Outfit" },
};
