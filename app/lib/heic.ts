export function isHeicFile(file: Pick<File, "name" | "type">) {
  return (
    ["image/heic", "image/heif"].includes(file.type.toLowerCase()) ||
    /\.(heic|heif)$/i.test(file.name)
  );
}

export async function convertHeicToJpeg(file: File): Promise<File> {
  // Dynamically import only when needed
  const convert = (await import("heic-convert")).default;

  const inputBuffer = new Uint8Array(await file.arrayBuffer());

  const outputBuffer = await convert({
    // @ts-expect-error - heic-convert types are overly strict; Uint8Array works at runtime
    buffer: inputBuffer,
    format: "JPEG",
    quality: 0.9,
  });

  return new File(
    [outputBuffer],
    file.name.replace(/\.(heic|heif)$/i, ".jpg"),
    {
      type: "image/jpeg",
      lastModified: file.lastModified,
    },
  );
}
