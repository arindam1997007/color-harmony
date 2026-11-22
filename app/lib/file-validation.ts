/**
 * File validation utilities for security
 * - Magic byte validation to prevent MIME type spoofing
 * - File size limits
 */

const FILE_SIZE_LIMIT = 30 * 1024 * 1024; // 30 MB

// Allowed MIME types for image files
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/heic",
  "image/heif",
];

/**
 * Validate file size
 */
export function validateFileSize(file: File): {
  valid: boolean;
  error?: string;
} {
  if (file.size > FILE_SIZE_LIMIT) {
    const limitMb = FILE_SIZE_LIMIT / (1024 * 1024);
    return {
      valid: false,
      error: `File size exceeds ${limitMb}MB limit. Please upload a smaller image.`,
    };
  }
  return { valid: true };
}

/**
 * Validate file magic bytes to prevent MIME type spoofing
 */
export async function validateFileMagicBytes(file: File): Promise<{
  valid: boolean;
  error?: string;
}> {
  try {
    // Dynamically import only when needed to avoid slowing down initial load
    const fileTypeFromBuffer = (
      await import("magic-bytes.js")
    ).default;

    // Read first 4096 bytes for magic byte detection
    const buffer = await file.slice(0, 4096).arrayBuffer();
    const uint8Array = new Uint8Array(buffer);

    // Detect file type from magic bytes (returns array of possible types)
    const fileTypes = fileTypeFromBuffer(uint8Array);

    if (!fileTypes || fileTypes.length === 0) {
      return {
        valid: false,
        error: "File type could not be determined. Please upload a valid image.",
      };
    }

    // Check if any detected MIME type is allowed
    const isAllowed = fileTypes.some((ft: any) =>
      ALLOWED_MIME_TYPES.includes(ft.mime)
    );

    if (!isAllowed) {
      const detectedTypes = fileTypes.map((ft: any) => ft.mime).join(", ");
      return {
        valid: false,
        error: `File type "${detectedTypes}" is not supported. Please upload a JPG, PNG, GIF, WebP, or HEIC image.`,
      };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: "File validation failed. Please try another file.",
    };
  }
}

/**
 * Comprehensive file validation
 */
export async function validateImageFile(file: File): Promise<{
  valid: boolean;
  error?: string;
}> {
  // Check file size first (faster)
  const sizeValidation = validateFileSize(file);
  if (!sizeValidation.valid) {
    return sizeValidation;
  }

  // Check MIME type as first line of defense, or check file extension for HEIC
  const isHeic = ["image/heic", "image/heif"].includes(file.type.toLowerCase());
  const isHeicByExtension = /\.(heic|heif)$/i.test(file.name);
  const isStandardImage = file.type.startsWith("image/");

  if (!isStandardImage && !isHeic && !isHeicByExtension) {
    return {
      valid: false,
      error: "Please choose an image file (JPG, PNG, WebP, GIF, or HEIC).",
    };
  }

  // Validate magic bytes to prevent MIME spoofing
  return validateFileMagicBytes(file);
}
