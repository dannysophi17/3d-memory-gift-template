import type { CSSProperties, ReactElement } from 'react';

/** Pixel gift artwork, laid out on a 32x32 grid and scaled to any size. */
export function GiftIcon({ size }: { size: number }): ReactElement {
  const u = size / 32;

  const block = (
    x: number,
    y: number,
    w: number,
    h: number,
    background: string,
  ): CSSProperties => ({
    position: 'absolute',
    left: x * u,
    top: y * u,
    width: w * u,
    height: h * u,
    background,
  });

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: size,
        height: size,
        background: '#0a0d1a',
      }}
    >
      {/* Tiny stars */}
      <div style={block(4, 4, 2, 2, '#ffe08f')} />
      <div style={block(26, 6, 2, 2, '#7fc0ff')} />
      <div style={block(24, 24, 2, 2, '#6fe0a4')} />

      {/* Bow */}
      <div style={block(10, 5, 5, 4, '#ffcf4d')} />
      <div style={block(17, 5, 5, 4, '#ffcf4d')} />
      <div style={block(14, 6, 4, 3, '#ffe08f')} />

      {/* Lid */}
      <div style={block(3, 10, 26, 5, '#9a4de0')} />
      <div style={block(3, 10, 26, 2, '#b06bff')} />

      {/* Body */}
      <div style={block(5, 15, 22, 13, '#7b34bd')} />
      <div style={block(5, 15, 22, 2, '#8f45d4')} />

      {/* Ribbon */}
      <div style={block(14, 10, 4, 18, '#ffcf4d')} />
      <div style={block(14, 10, 2, 18, '#ffe08f')} />
    </div>
  );
}
