"use client";

import Image from "next/image";
import { ImageStage } from "./components/ImageStage/ImageStage";
import { PalettePanel } from "./components/PalettePanel/PalettePanel";
import { useColorHarmony } from "./hooks/use-color-harmony";
import { useImagePalette } from "./hooks/use-image-palette";
import styles from "./styles/page.module.css";

export default function Home() {
  const {
    imageUrl,
    imageName,
    colors,
    colorLocations,
    isProcessing,
    processFile,
    handleDeleteColor,
    recalculateColorLocations,
  } = useImagePalette();

  const {
    harmony,
    setHarmony,
    isMaxSaturation,
    setIsMaxSaturation,
    activeHarmony,
    displayedColors,
  } = useColorHarmony(colors);

  return (
    <main className={styles.appShell}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="#top" aria-label="Chroma home">
          <Image
            src="/logo.png"
            alt=""
            width={128}
            height={128}
            sizes="(max-width: 768px) 48px, 128px"
            className={styles.brandImage}
          />
        </a>
        <p>Color Palette for Images</p>
      </header>
      <section className={styles.hero} id="top">
        <div>
          <p className={styles.eyebrow}>COLOR, DISTILLED</p>
          <h1>
            Find the colors
            <br />
            <em>that tell the story.</em>
          </h1>
        </div>
        <p className={styles.intro}>
          Upload an image and uncover its defining shades, mapped by hue and
          rendered in HSL.
        </p>
      </section>
      <section className={styles.workspace} aria-label="Color extractor">
        <ImageStage
          imageUrl={imageUrl}
          imageName={imageName}
          colors={colors}
          colorLocations={colorLocations}
          isProcessing={isProcessing}
          onFileSelected={processFile}
          onImageLoad={recalculateColorLocations}
        />
        <PalettePanel
          colors={colors}
          displayedColors={displayedColors}
          harmony={harmony}
          activeHarmony={activeHarmony}
          isMaxSaturation={isMaxSaturation}
          onSaturationChange={setIsMaxSaturation}
          onHarmonyChange={setHarmony}
          onDeleteColor={handleDeleteColor}
        />
      </section>
      <footer className={styles.footer}>
        <span>LOCAL IMAGE ANALYSIS</span>
        <span>YOUR IMAGE STAYS IN YOUR BROWSER</span>
      </footer>
    </main>
  );
}
