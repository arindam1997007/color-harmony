"use client";

import { useEffect, useState } from "react";
import {
  findColorLocations,
  rgbToHsl,
  sortColorsByProportion,
} from "../lib/color-utils";
import type { Color, ColorLocation } from "../types";
import { convertHeicToJpeg, isHeicFile } from "../lib/heic";
import { validateImageFile } from "../lib/file-validation";
import { useToast } from "../components/UI/Toast/ToastContext";

export function useImagePalette() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [colors, setColors] = useState<Color[]>([]);
  const [colorLocations, setColorLocations] = useState<ColorLocation[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { addToast } = useToast();

  useEffect(
    () => () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    },
    [imageUrl],
  );

  const processFile = async (file?: File) => {
    if (!file) return;

    // Validate file before processing
    const validation = await validateImageFile(file);
    if (!validation.valid) {
      addToast(validation.error || "Invalid file.", "error");
      return;
    }

    const isHeic = isHeicFile(file);

    setIsProcessing(true);
    let sourceFile = file;
    try {
      if (isHeic) sourceFile = await convertHeicToJpeg(file);
    } catch (e) {
      console.error(e);
      const errorMsg =
        "That HEIC/HEIF image could not be converted. Please try another file.";
      addToast(errorMsg, "error");
      setIsProcessing(false);
      return;
    }

    const url = URL.createObjectURL(sourceFile);
    const image = new Image();
    image.onload = async () => {
      try {
        // Dynamically import only when needed
        const { getPaletteSync } = await import("colorthief");

        const palette = getPaletteSync(image, {
          colorCount: 6,
          colorSpace: "oklch",
          ignoreWhite: false,
        });

        if (!palette) throw new Error("No palette returned");

        const extractedColors = sortColorsByProportion(
          palette
            .map((color) => {
              const rgb = color.rgb();
              return {
                ...rgb,
                hex: color.hex().toUpperCase(),
                ...rgbToHsl(rgb),
                proportion: color.proportion * 100,
              };
            })
            .filter((color) => (color.proportion ?? 0) > 2),
        ).slice(0, 5);

        setColors(extractedColors);
        setColorLocations(findColorLocations(image, extractedColors));
      } catch {
        URL.revokeObjectURL(url);
        const errorMsg =
          "The image palette could not be extracted. Please try another file.";
        addToast(errorMsg, "error");

        setIsProcessing(false);
        return;
      }

      setImageUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return url;
      });

      setImageName(file.name);
      setIsProcessing(false);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      const errorMsg = "That image could not be read. Please try another file.";
      addToast(errorMsg, "error");

      setIsProcessing(false);
    };
    image.src = url;
  };

  const handleDeleteColor = (colorToDelete: Color) => {
    setColors((prevColors) =>
      prevColors.filter((color) => color.hex !== colorToDelete.hex),
    );

    setColorLocations((prevLocations) =>
      prevLocations.filter(
        (location, index) => colors[index].hex !== colorToDelete.hex,
      ),
    );
  };

  const recalculateColorLocations = () => {
    const imgElement = document.querySelector(
      `img[src="${imageUrl}"]`,
    ) as HTMLImageElement | null;

    if (imgElement && colors.length > 0) {
      const newLocations = findColorLocations(imgElement, colors);
      setColorLocations(newLocations);
    }
  };

  return {
    imageUrl,
    imageName,
    colors,
    colorLocations,
    isProcessing,
    processFile,
    handleDeleteColor,
    recalculateColorLocations,
  };
}
