export type BackgroundMediaKind = 'image' | 'video';

/** Direct HTTPS link to an image, GIF, or video file (not YouTube/TikTok page URLs). */
export function parseBackgroundUrl(input: string): { url: string; kind: BackgroundMediaKind } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

    const path = parsed.pathname.toLowerCase();
    const isVideo =
      /\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(path) ||
      parsed.searchParams.get('format') === 'mp4';

    return {
      url: parsed.href,
      kind: isVideo ? 'video' : 'image',
    };
  } catch {
    return null;
  }
}

export function detectBackgroundKind(url: string): BackgroundMediaKind {
  return parseBackgroundUrl(url)?.kind ?? 'image';
}
