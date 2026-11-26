import type { Color, HarmonyKey } from "../../types";
import { cn } from "../../lib/cn";
import { DeleteIcon } from "../../icons/delete";
import styles from "./PaletteList.module.css";

type Props = {
  colors: Color[];
  harmony?: HarmonyKey;
  onDeleteColor: (color: Color) => void;
};

export function PaletteList({
  colors,
  harmony = "custom",
  onDeleteColor,
}: Props) {
  const isExtracted = harmony === "custom";

  return (
    <div className={styles.list}>
      {colors.length
        ? colors.map((color, index) => (
            <div className={styles.row} key={`${color.hex}-${index}`}>
              <span
                className={styles.swatch}
                style={{ backgroundColor: color.hex }}
              />
              <div>
                <strong>
                  HSL {color.h}° · {color.s}% · {color.l}%{" "}
                  {isExtracted && (
                    <span className={styles.proportion}>
                      {" "}
                      ({color?.proportion?.toFixed(2)}%)
                    </span>
                  )}
                </strong>
                <span>{color.hex}</span>
              </div>

              <button
                className={styles.deleteButton}
                onClick={() => onDeleteColor(color)}
                aria-label={`Remove ${color.hex}`}
              >
                <DeleteIcon />
              </button>
              <span className={styles.number}>0{index + 1}</span>
            </div>
          ))
        : [1, 2, 3, 4, 5].map((index) => (
            <div className={cn(styles.row, styles.placeholder)} key={index}>
              <span className={styles.swatch} />
              <div>
                <strong>—</strong>
                <span>HSL —</span>
              </div>
              <span className={styles.number}>0{index}</span>
            </div>
          ))}
    </div>
  );
}
