import { describe, expect, it } from 'vitest';
import { ARRANGEMENT_SECTIONS, getSectionAtTime } from './sections';
import { RuleBasedDetroitGenerator } from './ruleBasedGenerator';
import { TemplateVariantGenerator } from './templateGenerator';

describe('arrangement sections', () => {
  it('cover exactly 45 seconds', () => {
    expect(ARRANGEMENT_SECTIONS[0].start).toBe(0);
    expect(ARRANGEMENT_SECTIONS.at(-1)?.end).toBe(45);
  });

  it('returns the expected section for a timestamp', () => {
    expect(getSectionAtTime(4).id).toBe('intro');
    expect(getSectionAtTime(22).id).toBe('peak');
    expect(getSectionAtTime(44.9).id).toBe('outro');
  });
});

describe('RuleBasedDetroitGenerator', () => {
  it('returns deterministic 45-second Strudel code for the same seed', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const input = { seed: 'motor-city', bpm: 136, visualMode: 'thermal-fluid' as const, intensity: 0.8 };

    const first = await generator.generate(input);
    const second = await generator.generate(input);

    expect(first).toEqual(second);
    expect(first.durationSeconds).toBe(45);
    expect(first.strudelCode).toContain('setcps');
    expect(first.strudelCode).toContain('arrangement: 45s');
    expect(first.visualHints.length).toBeGreaterThan(0);
  });
});

describe('TemplateVariantGenerator', () => {
  it('loads a known template and preserves the generator contract', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'sub',
      bpm: 132,
      visualMode: 'signal-organism',
      intensity: 0.6,
      templateId: 'subsurface-relay',
    });

    expect(piece.title).toContain('Subsurface Relay');
    expect(piece.durationSeconds).toBe(45);
    expect(piece.strudelCode).toContain('Subsurface Relay');
  });
});
