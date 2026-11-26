import convert from "color-convert";
import type {
  Color,
  ColorLocation,
  RgbColor,
  HarmonyDefinition,
} from "../types";

export const HARMONIES: HarmonyDefinition[] = [
  { key: "custom", label: "Custom", glyph: "•••" },
  {
    key: "complementary",
    label: "Complementary",
    glyph: "↔",
  },
  {
    key: "splitComplementary",
    label: "Split complementary",
    glyph: "Y",
  },
  { key: "triadic", label: "Triadic", glyph: "△" },
  {
    key: "tetradic",
    label: "Tetradic",
    glyph: "□",
  },
  { key: "analogous", label: "Analogous", glyph: "⌁" },
];

export function rgbToHsl({ r, g, b }: RgbColor) {
  const [h, s, l] = convert.rgb.hsl([r, g, b]);
  return { h: Math.round(h), s: Math.round(s), l: Math.round(l) };
}

export function createHarmony(base: Color, harmonyKey: string): Color[] {
  if (harmonyKey === "custom") {
    return [base];
  }

  // Define harmony offsets (in degrees)
  const harmonyOffsets: Record<string, number[]> = {
    complementary: [0, 180],
    splitComplementary: [0, 150, 210],
    triadic: [0, 120, 240],
    tetradic: [0, 90, 180, 270],
    analogous: [0, 30, 330],
  };

  const offsets = harmonyOffsets[harmonyKey] || [0];

  return offsets.map((offset) => {
    const h = (base.h + offset) % 360;
    // Preserve original saturation and lightness
    const s = base.s;
    const l = base.l;
    const [r, g, b] = convert.hsl.rgb([h, s, l]);
    const hex = `#${[r, g, b]
      .map((v) => Math.round(v).toString(16).padStart(2, "0"))
      .join("")}`.toUpperCase();

    return {
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b),
      hex,
      h,
      s,
      l,
    };
  });
}

export function wheelPosition(color: Color, isMaxSaturation: boolean) {
  const angle = color.h - 90;
  const radius = isMaxSaturation ? 42 : 10 + color.s * 0.32;
  return {
    x: 50 + Math.cos((angle * Math.PI) / 180) * radius,
    y: 50 + Math.sin((angle * Math.PI) / 180) * radius,
  };
}

export function closestColor(source: Color, candidates: Color[]) {
  return candidates.reduce<Color | undefined>((closest, candidate) => {
    if (!closest) return candidate;
    const candidateDistance =
      (source.r - candidate.r) ** 2 +
      (source.g - candidate.g) ** 2 +
      (source.b - candidate.b) ** 2;
    const closestDistance =
      (source.r - closest.r) ** 2 +
      (source.g - closest.g) ** 2 +
      (source.b - closest.b) ** 2;
    return candidateDistance < closestDistance ? candidate : closest;
  }, undefined);
}

export function sortColorsByProportion(colors: Color[]) {
  return [...colors].sort(
    (first, second) => (second.proportion ?? 0) - (first.proportion ?? 0)
  );
}

export function findColorLocations(
  image: HTMLImageElement,
  colors: Color[]
): ColorLocation[] {
  const canvas = document.createElement("canvas");
  const scale = Math.min(
    1,
    720 / Math.max(image.naturalWidth, image.naturalHeight)
  );
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const step = Math.max(
    1,
    Math.floor(Math.sqrt((canvas.width * canvas.height) / 60_000))
  );

  // Get the preview container dimensions
  // The image is rendered with object-fit: contain within a flex container
  const previewContainer = image.parentElement;
  if (!previewContainer) return [];

  const containerWidth = previewContainer.clientWidth;
  const containerHeight = previewContainer.clientHeight;
  const naturalAspect = image.naturalWidth / image.naturalHeight;
  const containerAspect = containerWidth / containerHeight;

  // Calculate the actual displayed image dimensions
  let displayedWidth: number;
  let displayedHeight: number;
  let offsetX: number;
  let offsetY: number;

  if (naturalAspect > containerAspect) {
    // Image is wider than container - constrained by width
    displayedWidth = containerWidth;
    displayedHeight = containerWidth / naturalAspect;
    offsetX = 0;
    offsetY = (containerHeight - displayedHeight) / 2;
  } else {
    // Image is taller than container - constrained by height
    displayedHeight = containerHeight;
    displayedWidth = containerHeight * naturalAspect;
    offsetX = (containerWidth - displayedWidth) / 2;
    offsetY = 0;
  }

  return colors.map((color) => {
    let closest = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      distance: Number.POSITIVE_INFINITY,
    };
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const index = (y * canvas.width + x) * 4;
        if (pixels[index + 3] < 160) continue;
        const distance =
          (pixels[index] - color.r) ** 2 +
          (pixels[index + 1] - color.g) ** 2 +
          (pixels[index + 2] - color.b) ** 2;
        if (distance < closest.distance) closest = { x, y, distance };
      }
    }

    // Convert canvas coordinates to displayed image position
    const displayX = (closest.x / canvas.width) * displayedWidth + offsetX;
    const displayY = (closest.y / canvas.height) * displayedHeight + offsetY;

    // Convert to percentages relative to the container
    return {
      x: (displayX / containerWidth) * 100,
      y: (displayY / containerHeight) * 100,
    };
  });
}
