const MAX_BYTES = 32 * 1024 * 1024;

export function validateLocalBackgroundFile(file: File): void {
  if (file.size > MAX_BYTES) {
    throw new Error(
      `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB, max 32 MB).`,
    );
  }
  const ok =
    file.type.startsWith('video/') ||
    file.type.startsWith('image/') ||
    /\.(mp4|webm|mov|gif|jpe?g|png|webp)$/i.test(file.name);
  if (!ok) {
    throw new Error('Choose a video (.mp4, .webm) or image (.jpg, .png, .gif).');
  }
}
