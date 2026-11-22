"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import type { Color, ColorLocation } from "../../types";
import styles from "./ImageStage.module.css";

type Props = {
  imageUrl: string | null;
  imageName: string;
  colors: Color[];
  colorLocations: ColorLocation[];
  isProcessing: boolean;
  onFileSelected: (file?: File) => void;
};

export function ImageStage({
  imageUrl,
  imageName,
  colors,
  colorLocations,
  isProcessing,
  onFileSelected,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    onFileSelected(event.dataTransfer.files[0]);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileSelected(event.target.files?.[0]);
    event.currentTarget.value = "";
  };

  return (
    <div
      className={`${styles.stage} ${isDragging ? styles.isDragging : ""}`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
    >
      {imageUrl ? (
        <>
          <div className={styles.preview}>
            <img
              src={imageUrl}
              alt={`Preview of ${imageName}`}
              className={styles.image}
            />
            {colorLocations.map((location, index) => (
              <span
                className={styles.colorDot}
                key={`${colors[index]?.hex}-${index}`}
                style={{
                  backgroundColor: colors[index]?.hex,
                  left: `${location.x}%`,
                  top: `${location.y}%`,
                }}
              >
                <span>{index + 1}</span>
              </span>
            ))}
          </div>
          <button
            className={styles.replaceButton}
            onClick={() => inputRef.current?.click()}
          >
            Replace image
          </button>
          <p className={styles.caption}>{imageName}</p>
        </>
      ) : (
        <button
          className={styles.uploadPanel}
          onClick={() => inputRef.current?.click()}
        >
          <span className={styles.uploadIcon}>↑</span>
          <strong>Drop an image here</strong>
          <span>or browse your files</span>
          <small>JPG, PNG, WebP, GIF, HEIC</small>
        </button>
      )}
      {isProcessing && (
        <div className={styles.loadingOverlay} role="status" aria-live="polite">
          <span>Extracting palette</span>
          <div className={styles.loadingTrack}>
            <span />
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        className={styles.visuallyHidden}
        type="file"
        accept="image/*,.heic,.heif,image/heic,image/heif"
        onChange={onChange}
      />
    </div>
  );
}
