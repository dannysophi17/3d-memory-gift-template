import { ImageResponse } from 'next/og';

import { GiftIcon } from './icon-art';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/**
 * Icon used by iOS for tabs, bookmarks and the home screen. Without this,
 * Safari falls back to a generic icon or a page screenshot.
 */
export default function AppleIcon() {
  return new ImageResponse(<GiftIcon size={180} />, size);
}
