// Brand context: shared components read colours/fonts from here, each video provides its own.
import React, { createContext, useContext } from "react";

export type Brand = {
  colors: {
    bgTop: string; // upper glow of the backdrop
    bgMid: string;
    bgBottom: string;
    accent: string; // THE hero colour (lime in v1)
    accentDeep: string; // darker end of accent gradients
    accentSoft: string; // pale tint for icon tiles
    good: string; // check marks
    bad: string; // crosses
    card: string;
    cardText: string;
    cardMuted: string;
    text: string;
    textDim: string; // upcoming caption words
    glow: string;
    shadow: string;
  };
  fonts: { bangla: string; display: string };
};

export const defaultBrand: Brand = {
  colors: {
    bgTop: "#0F4A1F",
    bgMid: "#0B2A12",
    bgBottom: "#030D06",
    accent: "#B5F04F",
    accentDeep: "#62BC37",
    accentSoft: "#E4F9D2",
    good: "#5CC23F",
    bad: "#F0584C",
    card: "#FFFFFF",
    cardText: "#0E2415",
    cardMuted: "#62705F",
    text: "#FFFFFF",
    textDim: "rgba(255,255,255,0.42)",
    glow: "rgba(181,240,79,0.45)",
    shadow: "rgba(0,0,0,0.45)",
  },
  fonts: { bangla: "Hind Siliguri", display: "Outfit" },
};

const Ctx = createContext<Brand>(defaultBrand);
export const BrandProvider: React.FC<{ brand: Brand; children: React.ReactNode }> = ({ brand, children }) => (
  <Ctx.Provider value={brand}>{children}</Ctx.Provider>
);
export const useBrand = () => useContext(Ctx);
