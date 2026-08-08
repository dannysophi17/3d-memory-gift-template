import { ImageResponse } from 'next/og';

import { GiftIcon } from './icon-art';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

/**
 * Browser tab icon. Rendered as a PNG because mobile browsers are inconsistent
 * about SVG favicons.
 */
export default function Icon() {
  return new ImageResponse(<GiftIcon size={64} />, size);
}
