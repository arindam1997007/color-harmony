"use client";

import { HARMONIES } from "../../lib/color-utils";
import type { HarmonyDefinition, HarmonyKey } from "../../types";
import { cn } from "../../lib/cn";
import styles from "./HarmonyPicker.module.css";

type Props = {
  activeHarmony: HarmonyDefinition;
  harmony: HarmonyKey;
  hasColors: boolean;
  onHarmonyChange: (harmony: HarmonyKey) => void;
};

export function HarmonyPicker({
  activeHarmony,
  harmony,
  hasColors,
  onHarmonyChange,
}: Props) {
  return (
    <div className={styles.picker}>
      <strong>Color harmony: </strong>
      <span>{activeHarmony.label}</span>
      <div className={styles.options} aria-label="Color harmony options">
        {HARMONIES.map((item) => (
          <button
            key={item.key}
            className={cn(harmony === item.key ? styles.isActive : undefined)}
            type="button"
            onClick={() => onHarmonyChange(item.key)}
            aria-pressed={harmony === item.key}
            disabled={!hasColors}
          >
            <span className={styles.glyph}>{item.glyph}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
