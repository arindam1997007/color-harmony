"use client";

import type {
  Color,
  HarmonyDefinition,
  HarmonyKey,
} from "../../types";
import { ColorWheel } from "../ColorWheel/ColorWheel";
import { HarmonyPicker } from "../HarmonyPicker/HarmonyPicker";
import { PaletteList } from "../PaletteList/PaletteList";
import styles from "./PalettePanel.module.css";

type Props = {
  colors: Color[];
  displayedColors: Color[];
  harmony: HarmonyKey;
  activeHarmony: HarmonyDefinition;
  isMaxSaturation: boolean;
  onSaturationChange: (value: boolean) => void;
  onHarmonyChange: (harmony: HarmonyKey) => void;
  onDeleteColor: (color: Color) => void;
};

export function PalettePanel({
  colors,
  displayedColors,
  harmony,
  activeHarmony,
  isMaxSaturation,
  onSaturationChange,
  onHarmonyChange,
  onDeleteColor,
}: Props) {
  return (
    <aside className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <p>
            {harmony === "custom" ? "EXTRACTED PALETTE" : "HARMONY SUGGESTION"}
          </p>
          <h2>
            {harmony === "custom" ? "Dominant colors" : activeHarmony.label}
          </h2>
        </div>
        <span className={styles.count}>{displayedColors.length || 5}</span>
      </div>
      <ColorWheel
        colors={colors}
        displayedColors={displayedColors}
        harmony={harmony}
        isMaxSaturation={isMaxSaturation}
        onSaturationChange={onSaturationChange}
      />
      <HarmonyPicker
        activeHarmony={activeHarmony}
        harmony={harmony}
        hasColors={Boolean(colors.length)}
        onHarmonyChange={onHarmonyChange}
      />
      <PaletteList colors={displayedColors} harmony={harmony} onDeleteColor={onDeleteColor} />
    </aside>
  );
}
