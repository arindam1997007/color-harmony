/**
 * Clipboard utility functions for handling image paste operations
 */

/**
 * Detect if the device is mobile (iPhone, iPad, or Android)
 */
export function isMobileDevice(): boolean {
  return /iPhone|iPad|Android/i.test(navigator.userAgent);
}

/**
 * Handle paste events and extract image files from clipboard data
 * @param items - ClipboardDataTransfer items from paste event
 * @returns Image file if found, undefined otherwise
 */
export function extractImageFromPasteEvent(
  items: DataTransferItemList | undefined
): File | undefined {
  if (!items) return undefined;

  for (let i = 0; i < items.length; i++) {
    if (items[i].kind === "file" && items[i].type.startsWith("image/")) {
      const file = items[i].getAsFile();
      if (file) return file;
    }
  }

  return undefined;
}

/**
 * Read image from device clipboard using the Clipboard API
 * Useful for mobile devices where paste events may not work as expected
 * @returns Image file if found, undefined otherwise
 */
export async function readImageFromClipboard(): Promise<File | undefined> {
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imageType = item.types.find((type) => type.startsWith("image/"));
      if (imageType) {
        const imageBlob = await item.getType(imageType);
        const file = new File([imageBlob], "pasted-image", {
          type: imageBlob.type,
        });
        return file;
      }
    }
  } catch (err) {
    console.error("Failed to read clipboard:", err);
  }

  return undefined;
}
