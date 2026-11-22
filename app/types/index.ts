/**
 * Core color and harmony types for the application
 */

export type RgbColor = { r: number; g: number; b: number };

export type Color = RgbColor & {
  hex: string;
  h: number;
  s: number;
  l: number;
} & { proportion?: number };

export type ColorLocation = { x: number; y: number };

export type HarmonyKey =
  | "custom"
  | "complementary"
  | "splitComplementary"
  | "triadic"
  | "tetradic"
  | "analogous";

export type HarmonyDefinition = {
  key: HarmonyKey;
  label: string;
  glyph: string;
};
