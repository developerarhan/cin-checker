import { describe, expect, it } from 'vitest';

describe('Stage 1 setup', () => {
  it('runs Vitest with strict TypeScript', () => {
    const label: string = 'cin-checker';
    expect(label).toBe('cin-checker');
  });
});
