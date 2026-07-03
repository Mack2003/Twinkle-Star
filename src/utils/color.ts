/**
 * Adjusts the lightness or darkness of a given color.
 *
 * @param color The color in HEX (e.g., "#FF0000") or RGB (e.g., "rgb(255, 0, 0)")
 * @param amount The amount to adjust. Negative (-) for lighter, Positive (+) for darker.
 *               Can be a decimal (e.g., -0.2 for 20% lighter) or percentage (e.g., -20).
 * @returns The adjusted color in the same format as the input.
 */
export function adjustColor(color: string, amount: number): string {
  // Normalize amount to a range of -1.0 to 1.0
  const normalizedAmount = amount >= -1 && amount <= 1 ? amount : amount / 100;

  let r: number, g: number, b: number;
  let isHex = false;

  // Parse HEX
  if (color.startsWith('#')) {
    isHex = true;
    let hex = color.replace('#', '');
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const num = parseInt(hex, 16);
    r = (num >> 16) & 255;
    g = (num >> 8) & 255;
    b = num & 255;
  }
  // Parse RGB
  else if (color.startsWith('rgb')) {
    const match = color.match(/\d+(\.\d+)?/g);
    if (!match || match.length < 3) return color; // Invalid format
    r = parseInt(match[0], 10);
    g = parseInt(match[1], 10);
    b = parseInt(match[2], 10);
  } else {
    // Unsupported format, return original
    return color;
  }

  // Adjust color:
  // +amount = darker (mix with black)
  // -amount = lighter (mix with white)
  if (normalizedAmount > 0) {
    const factor = 1 - normalizedAmount;
    r = Math.round(r * factor);
    g = Math.round(g * factor);
    b = Math.round(b * factor);
  } else if (normalizedAmount < 0) {
    const factor = Math.abs(normalizedAmount);
    r = Math.round(r + (255 - r) * factor);
    g = Math.round(g + (255 - g) * factor);
    b = Math.round(b + (255 - b) * factor);
  }

  // Ensure bounds
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));

  if (isHex) {
    // Return Hex
    const toHex = (n: number) => {
      const hex = n.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  } else {
    // Return RGB
    return `rgb(${r}, ${g}, ${b})`;
  }
}
