"use client";

import { useEffect, useState } from "react";
import { findColorLocations, rgbToHsl, sortColorsByProportion } from "../lib/color-utils";
import type { Color, ColorLocation } from "../types";
import { convertHeicToJpeg, isHeicFile } from "../lib/heic";
import { validateImageFile } from "../lib/file-validation";

export function useImagePalette() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [colors, setColors] = useState<Color[]>([]);
  const [colorLocations, setColorLocations] = useState<ColorLocation[]>([]);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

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
      setError(validation.error || "Invalid file.");
      return;
    }

    const isHeic = isHeicFile(file);

    setError("");
    setIsProcessing(true);
    let sourceFile = file;
    try {
      if (isHeic) sourceFile = await convertHeicToJpeg(file);
    } catch (e) {
      console.error(e);
      setError(
        "That HEIC/HEIF image could not be converted. Please try another file.",
      );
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
        setError(
          "The image palette could not be extracted. Please try another file.",
        );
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
      setError("That image could not be read. Please try another file.");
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
      `img[src="${imageUrl}"]`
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
    error,
    isProcessing,
    processFile,
    handleDeleteColor,
    recalculateColorLocations,
  };
}
