import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ARRANGEMENT_SECTIONS, getSectionAtTime } from './sections';
import { TECHNO_KIT_SAMPLE_MAP_PATH, TECHNO_KIT_SAMPLES, pickKitSample } from './technoKit';
import { RuleBasedDetroitGenerator } from './ruleBasedGenerator';
import { TemplateVariantGenerator } from './templateGenerator';

describe('techno kit metadata', () => {
  it('points at the bundled Strudel sample map', () => {
    expect(TECHNO_KIT_SAMPLE_MAP_PATH).toBe('/samples/techno-kit/strudel.json');
  });

  it('lists core sample roles', () => {
    expect(TECHNO_KIT_SAMPLES.kicks).toContain('kick_hard');
    expect(TECHNO_KIT_SAMPLES.kicks).toContain('fp_kick_04');
    expect(TECHNO_KIT_SAMPLES.rumbles).toContain('rumble_c');
    expect(TECHNO_KIT_SAMPLES.hats).toContain('hat_metal');
    expect(TECHNO_KIT_SAMPLES.hats).toContain('fp_closed_hat_01');
    expect(TECHNO_KIT_SAMPLES.stabs).toContain('stab_dark');
    expect(TECHNO_KIT_SAMPLES.melodies).toContain('fp_square_c4');
  });

  it('picks deterministic samples within a role', () => {
    const sample = pickKitSample('kicks', 4);

    expect(pickKitSample('kicks', 4)).toBe(sample);
    expect(TECHNO_KIT_SAMPLES.kicks).toContain(sample);
  });

  it('wraps negative seeds and offsets using normalized modulo', () => {
    expect(pickKitSample('kicks', -2, 1)).toBe('fp_kick_06');
  });

  it('ships a Strudel-compatible sample map with a base URL and array values', () => {
    const sampleMap = JSON.parse(readFileSync('public/samples/techno-kit/strudel.json', 'utf8')) as Record<
      string,
      string | string[]
    >;

    expect(sampleMap._base).toBe('/samples/techno-kit/');
    expect(sampleMap.kick_hard).toEqual(['kicks/kick_hard.wav']);
    expect(sampleMap.fp_kick_04).toEqual(['freepats/percussion/Kick04.wav']);
    expect(sampleMap.rumble_c).toEqual(['bass/rumble_c.wav']);
    expect(sampleMap.stab_dark).toEqual(['synths/stab_dark.wav']);
    expect(sampleMap.fp_square_c4).toEqual(['freepats/synth-square/C4.wav']);
  });
});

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

  it('clamps negative and non-finite timestamps to intro', () => {
    expect(getSectionAtTime(-1).id).toBe('intro');
    expect(getSectionAtTime(Number.NaN).id).toBe('intro');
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

  it('returns independent section objects for generated pieces', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const input = { seed: 'section-isolation', bpm: 136, visualMode: 'thermal-fluid' as const, intensity: 0.7 };

    const first = await generator.generate(input);
    const second = await generator.generate({ ...input, seed: 'section-isolation-2' });

    first.sections[0].label = 'Mutated Intro';

    expect(second.sections[0].label).toBe('Intro');
    expect(ARRANGEMENT_SECTIONS[0].label).toBe('Intro');
  });

  it('generates role-aware Strudel code using the built-in techno kit', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const piece = await generator.generate({
      seed: 'mills-electro-pressure',
      bpm: 142,
      visualMode: 'thermal-fluid',
      intensity: 0.9,
    });

    expect(piece.bpm).toBeGreaterThanOrEqual(132);
    expect(piece.strudelCode).toContain("samples('/samples/techno-kit/strudel.json')");
    expect(piece.strudelCode).not.toContain('github:tidalcycles/dirt-samples');
    expect(piece.strudelCode).toContain('style: Detroit 909 pressure + industrial club weight');
    expect(piece.strudelCode).toContain('arrange(');
    expect(piece.strudelCode).toContain('Engine');
    expect(piece.strudelCode).toContain('Rumble');
    expect(piece.strudelCode).toContain('Fracture');
    expect(piece.strudelCode).toContain('Pressure');
    expect(piece.strudelCode).toContain('Motif');
    expect(piece.strudelCode).toMatch(
      new RegExp(TECHNO_KIT_SAMPLES.kicks.join('|')),
    );
    expect(piece.strudelCode).toMatch(
      new RegExp(TECHNO_KIT_SAMPLES.rumbles.join('|')),
    );
    expect(piece.strudelCode).toMatch(
      new RegExp(TECHNO_KIT_SAMPLES.hats.join('|')),
    );
    expect(piece.strudelCode).toMatch(
      new RegExp(TECHNO_KIT_SAMPLES.snaresClaps.join('|')),
    );
    expect(piece.strudelCode).toMatch(
      new RegExp(TECHNO_KIT_SAMPLES.stabs.join('|')),
    );
  });

  it('supports all three techno styles in automatic generation', async () => {
    const generator = new RuleBasedDetroitGenerator();

    for (const style of ['detroit-acid', 'berlin-rumble', 'hypnotic-minimal'] as const) {
      const piece = await generator.generate({
        seed: `style-${style}`,
        bpm: 0,
        visualMode: 'thermal-fluid',
        intensity: 0.85,
        style,
      });

      expect(piece.strudelCode).toContain('arrange(');
      expect(piece.strudelCode).toContain("samples('/samples/techno-kit/strudel.json')");
      expect(piece.strudelCode).toContain('stack(engine, rumble, pressure, fracture, motif, stabs)');
    }
  });

  it('keeps the club bed alive instead of leaving full silent sections', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const piece = await generator.generate({
      seed: 'continuous-floor',
      bpm: 144,
      visualMode: 'thermal-fluid',
      intensity: 0.8,
    });

    expect(piece.strudelCode).not.toMatch(/gain\("<[^"]*\b0\b[^"]*"\)/);
    expect(piece.strudelCode).not.toContain('<~ ~');
  });
});

describe('TemplateVariantGenerator', () => {
  it('loads Dry Machine Pressure and preserves the generator contract', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'dry',
      bpm: 144,
      visualMode: 'thermal-fluid',
      intensity: 0.6,
      templateId: 'dry-machine-pressure',
    });

    expect(piece.title).toContain('Dry Machine Pressure');
    expect(piece.durationSeconds).toBe(45);
    expect(piece.strudelCode).toContain('Dry Machine Pressure');
    expect(piece.strudelCode).toContain("samples('/samples/techno-kit/strudel.json')");
    expect(piece.strudelCode).not.toContain('github:tidalcycles/dirt-samples');
  });

  it('loads Berlin Hard Techno (Rumble) as a hard built-in-kit starting point', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'rumble',
      bpm: 144,
      visualMode: 'thermal-fluid',
      intensity: 0.85,
      templateId: 'berlin-hard-rumble',
    });

    expect(piece.title).toContain('Berlin Hard Techno (Rumble)');
    expect(piece.bpm).toBe(144);
    expect(piece.strudelCode).toContain('style: Detroit 909 pressure + industrial club weight');
    expect(piece.strudelCode).toContain('arrange(');
    expect(piece.strudelCode).toContain('Rumble');
    expect(piece.strudelCode).toContain('hard return');
  });

  it('keeps every flagship template structured with arrange() and a Motif voice', async () => {
    const generator = new TemplateVariantGenerator();

    for (const templateId of ['detroit-acid-909', 'berlin-hard-rumble', 'hypnotic-minimal-loop', 'dry-machine-pressure']) {
      const piece = await generator.generate({
        seed: templateId,
        bpm: 140,
        visualMode: 'thermal-fluid',
        intensity: 0.75,
        templateId,
      });

      expect(piece.strudelCode).toContain('Motif');
      expect(piece.strudelCode).toContain('arrange(');
      expect(piece.strudelCode).not.toMatch(/gain\("<[^"]*\b0\b[^"]*"\)/);
      expect(piece.strudelCode).not.toContain('<~ ~');
    }
  });
});
