"use client";

import type { Color, HarmonyKey } from "../../types";
import { wheelPosition } from "../../lib/color-utils";
import { Toggle } from "../UI/Toggle/Toggle";
import styles from "./ColorWheel.module.css";
import { cn } from "@/app/lib/cn";

type Props = {
  colors: Color[];
  displayedColors: Color[];
  harmony: HarmonyKey;
  isMaxSaturation: boolean;
  onSaturationChange: (value: boolean) => void;
};

export function ColorWheel({
  colors,
  displayedColors,
  harmony,
  isMaxSaturation,
  onSaturationChange,
}: Props) {
  return (
    <>
      <Toggle
        isChecked={isMaxSaturation}
        onToggle={onSaturationChange}
        toggleLabel="Max saturation"
      />
      <div className={styles.wrap}>
        <div className={styles.wheel} aria-label="Hue color wheel">
          {harmony !== "custom" && (
            <>
              {colors.map((color, index) => {
                const position = wheelPosition(color, isMaxSaturation);
                return (
                  <span
                    key={`source-${color.hex}-${index}`}
                    className={`${styles.dot} ${styles.sourceDot}`}
                    style={{
                      backgroundColor: color.hex,
                      left: `${position.x}%`,
                      top: `${position.y}%`,
                    }}
                  />
                );
              })}
            </>
          )}
          {displayedColors.map((color, index) => {
            const position = wheelPosition(color, isMaxSaturation);
            const markerColor = isMaxSaturation
              ? `hsl(${color.h} 100% 50%)`
              : color.hex;
            return (
              <span
                key={`${color.hex}-${index}`}
                className={`${styles.dot} ${styles.harmonyDot}`}
                style={{
                  backgroundColor: markerColor,
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                }}
              >
                {index + 1}
              </span>
            );
          })}
        </div>

        <p
          className={cn(styles.hint, {
            [styles.visible]: harmony !== "custom",
          })}
        >
          Faded dots are original colors; arrows point to their nearest harmony
          match.
        </p>
      </div>
    </>
  );
}
