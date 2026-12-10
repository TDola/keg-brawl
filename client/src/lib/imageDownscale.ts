// imageDownscale.ts — browser-only portrait downscaling (PLAN §6). Never send full-resolution images to the server.
// Canvas is used so any source format works; output is a data URL ready for player:add / player:update.
export const MAX_IMAGE_DIMENSION = 128; // PLAN §6 — max dimension 128px, never upscale
const JPEG_QUALITY = 0.8; // ~0.8 quality when no transparency is needed (PLAN §6)

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read that image — try a PNG or JPEG screenshot')); // honest failure, never silently swallowed
    img.src = url;
  });
}

function hasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const data = ctx.getImageData(0, 0, width, height).data; // any semi-transparent pixel → keep PNG so transparency survives (JPEG would flatten it to black)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) {
      return true;
    }
  }
  return false;
}

export async function downscaleImage(source: Blob): Promise<string> {
  if (!(source instanceof Blob) || source.size === 0) {
    throw new Error('No image data — choose or paste an image first'); // honest failure, never silently swallowed
  }
  const objectUrl = URL.createObjectURL(source);
  try {
    const img = await loadImage(objectUrl); // throws if the blob is not a readable image — caller surfaces it in the panel
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) {
      throw new Error('Could not read that image — it has no dimensions'); // honest failure, never silently swallowed
    }
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(width, height)); // never upscale small images (PLAN §6)
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas is not available in this browser — cannot downscale the image'); // honest failure, never silently swallowed
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight); // transparent background preserved — never fill white first (would flatten transparency into JPEG black/white)
    const png = hasTransparency(ctx, targetWidth, targetHeight);
    return canvas.toDataURL(png ? 'image/png' : 'image/jpeg', JPEG_QUALITY); // quality is ignored for PNG — harmless to pass always
  } finally {
    URL.revokeObjectURL(objectUrl); // release the object URL even on failure
  }
}
