"use client";

import { useEffect, useMemo, useState } from "react";
import { createHarmony, HARMONIES } from "../lib/color-utils";
import type { Color, HarmonyKey } from "../types";

export function useColorHarmony(colors: Color[]) {
  const [harmony, setHarmony] = useState<HarmonyKey>("custom");
  const [isMaxSaturation, setIsMaxSaturation] = useState(false);
  // Keep track of the original primary color for harmony generation
  const [primaryColor, setPrimaryColor] = useState<Color | null>(null);

  useEffect(() => {
    setHarmony("custom");
    setIsMaxSaturation(false);
    // Update primary color when new colors are extracted
    if (colors.length > 0) {
      setPrimaryColor(colors[0]);
    }
  }, [colors]);

  const activeHarmony = useMemo(
    () => HARMONIES.find((item) => item.key === harmony) ?? HARMONIES[0],
    [harmony],
  );
  const displayedColors = useMemo(
    () =>
      harmony === "custom" || !primaryColor
        ? colors
        : createHarmony(primaryColor, harmony),
    [colors, harmony, primaryColor],
  );

  return {
    harmony,
    setHarmony,
    isMaxSaturation,
    setIsMaxSaturation,
    activeHarmony,
    displayedColors,
  };
}
