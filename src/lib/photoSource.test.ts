import { describe, expect, it } from 'vitest';

import { photoCandidates } from './photoSource';

describe('photoCandidates', () => {
  it('generates supported extensions for an extensionless path', () => {
    const candidates = photoCandidates('/photos/memory1-1');

    expect(candidates).toContain('/photos/memory1-1.jpg');
    expect(candidates).toContain('/photos/memory1-1.jpeg');
    expect(candidates).toContain('/photos/memory1-1.png');
    expect(candidates).toContain('/photos/memory1-1.webp');
    expect(candidates).toContain('/photos/memory1-1.avif');
  });

  it('tries the provided file first when it already has an extension', () => {
    const candidates = photoCandidates('/photos/memory1-1.webp');

    expect(candidates[0]).toBe('/photos/memory1-1.webp');
  });

  it('does not duplicate the original path', () => {
    const candidates = photoCandidates('/photos/memory1-1.jpg');

    expect(
      candidates.filter((candidate) => candidate === '/photos/memory1-1.jpg'),
    ).toHaveLength(1);
  });
});
