const SHORTCODES: Record<string, string> = {
  ':)': '😊',
  ':-)': '😊',
  ':(': '😢',
  ':D': '😄',
  ':fire:': '🔥',
  ':heart:': '❤️',
  ':star:': '⭐',
  ':thumbsup:': '👍',
  ':coffee:': '☕',
  ':moon:': '🌙',
  ':leaf:': '🌿',
  ':tomato:': '🍅',
  ':wave:': '👋',
  ':sparkles:': '✨',
};

export const EMOJI_PICKER = ['😊', '🔥', '❤️', '☕', '🌿', '🍅', '✨', '👋', '🌙', '⭐', '👍', '😄'];

export function expandEmojiShortcodes(text: string): string {
  let result = text;
  const keys = Object.keys(SHORTCODES).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    result = result.split(key).join(SHORTCODES[key]);
  }
  return result;
}
