"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import type { Color, ColorLocation } from "../../types";
import { cn } from "../../lib/cn";
import styles from "./ImageStage.module.css";
import {
  isMobileDevice,
  extractImageFromPasteEvent,
  readImageFromClipboard,
} from "../../lib/clipboard";

type Props = {
  imageUrl: string | null;
  imageName: string;
  colors: Color[];
  colorLocations: ColorLocation[];
  isProcessing: boolean;
  onFileSelected: (file?: File) => void;
  onImageLoad?: (locations: ColorLocation[]) => void;
};

export function ImageStage({
  imageUrl,
  imageName,
  colors,
  colorLocations,
  isProcessing,
  onFileSelected,
  onImageLoad,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    onFileSelected(event.dataTransfer.files[0]);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileSelected(event.target.files?.[0]);
    event.currentTarget.value = "";
  };

  const onPaste = (event: ClipboardEvent) => {
    const file = extractImageFromPasteEvent(event.clipboardData?.items);
    if (file) {
      event.preventDefault();
      onFileSelected(file);
    }
  };

  const onPasteFromClipboard = async () => {
    const file = await readImageFromClipboard();
    if (file) {
      onFileSelected(file);
    }
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    stage.addEventListener("paste", onPaste);
    return () => stage.removeEventListener("paste", onPaste);
  }, []);

  useEffect(() => {
    // Detect mobile devices for clipboard API button
    setIsMobile(isMobileDevice());
  }, []);

  return (
    <div
      ref={stageRef}
      className={cn(styles.stage, isDragging ? styles.isDragging : undefined)}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      tabIndex={0}
    >
      {imageUrl ? (
        <>
          <div className={styles.preview}>
            <img
              ref={imageRef}
              src={imageUrl}
              alt={`Preview of ${imageName}`}
              className={styles.image}
              onLoad={() => {
                // Image is now rendered in the DOM, notify parent
                onImageLoad?.(colorLocations);
              }}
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
          <span>or paste · or browse your files</span>
          {isMobile && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onPasteFromClipboard();
              }}
              style={{
                marginTop: "12px",
                padding: "8px 16px",
                backgroundColor: "rgba(0, 0, 0, 0.1)",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              📋 Paste from clipboard
            </button>
          )}
          <small>JPG, PNG, WebP, GIF, TIFF, HEIC</small>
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
        accept="image/*,.heic,.heif,image/heic,image/heif,image/tiff"
        onChange={onChange}
      />
    </div>
  );
}
