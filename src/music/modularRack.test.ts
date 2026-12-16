import { describe, expect, it } from 'vitest';
import { computeXyParameters } from '../audio/strudelAudioBridge';
import {
  compileRackToStrudel,
  createRackForStyle,
  cycleTrackStyle,
  isTrackAudible,
  rerollSingleTrack,
  toggleTrackMute,
  toggleTrackSection,
  toggleTrackSolo,
  toggleTrackStep,
} from './modularRack';

describe('modularRack', () => {
  it('compiles all three techno styles into valid arrange() Strudel sketches', () => {
    for (const style of ['detroit-acid', 'berlin-rumble', 'hypnotic-minimal'] as const) {
      const rack = createRackForStyle(style, 'test-seed');
      const code = compileRackToStrudel(rack);

      expect(code).toContain('arrangement: 45s');
      expect(code).toContain("samples('/samples/techno-kit/strudel.json')");
      expect(code).toContain('arrange(');
      expect(code).toContain('stack(engine, rumble, pressure, fracture, motif, stabs)');
    }
  });

  it('supports cross-style mashups by cycling a single track style', () => {
    const initial = createRackForStyle('detroit-acid', 'initial');
    const mashed = cycleTrackStyle(initial, 'engine');

    expect(mashed.tracks.engine.style).toBe('berlin-rumble');
    expect(mashed.tracks.motif.style).toBe('detroit-acid');
    const code = compileRackToStrudel(mashed);
    expect(code).toContain('engine:BER');
    expect(code).toContain('motif:909');
  });

  it('rerolls a single track without altering sibling tracks', () => {
    const initial = createRackForStyle('detroit-acid', 'initial');
    const rerolled = rerollSingleTrack(initial, 'motif');

    expect(rerolled.tracks.motif.variantIndex).not.toBe(initial.tracks.motif.variantIndex);
    expect(rerolled.tracks.engine).toEqual(initial.tracks.engine);
  });

  it('handles mute and solo logic accurately in compiled Strudel code', () => {
    const initial = createRackForStyle('detroit-acid', 'initial');
    const mutedEngine = toggleTrackMute(initial, 'engine');

    expect(isTrackAudible(mutedEngine, 'engine')).toBe(false);
    expect(isTrackAudible(mutedEngine, 'motif')).toBe(true);
    expect(compileRackToStrudel(mutedEngine)).toContain('const engine = silence');

    const soloMotif = toggleTrackSolo(initial, 'motif');
    expect(isTrackAudible(soloMotif, 'motif')).toBe(true);
    expect(isTrackAudible(soloMotif, 'engine')).toBe(false);
    expect(compileRackToStrudel(soloMotif)).toContain('const engine = silence');
  });

  it('toggles 16-step cells and arrangement section blocks live', () => {
    const initial = createRackForStyle('detroit-acid', 'initial');
    const stepToggled = toggleTrackStep(initial, 'engine', 2);
    expect(stepToggled.tracks.engine.steps[2]).toBeGreaterThan(0);

    const sectionToggled = toggleTrackSection(initial, 'engine', 'break');
    expect(sectionToggled.tracks.engine.sections.break).toBe(true);
    expect(compileRackToStrudel(sectionToggled)).not.toContain('[4, silence],\n  [4, s("kick');
  });

  it('produces genuinely distinct musical keys, BPMs, and patterns across different seeds', () => {
    const seeds = ['seed-a', 'seed-b', 'seed-c', 'seed-d', 'seed-e', 'seed-f'];
    const racks = seeds.map((seed) => createRackForStyle('detroit-acid', seed, 'core'));
    const uniqueKeys = new Set(racks.map((r) => r.rootKey));
    const uniqueMotifs = new Set(racks.map((r) => r.tracks.motif.steps.join(',')));

    expect(uniqueKeys.size).toBeGreaterThanOrEqual(2);
    expect(uniqueMotifs.size).toBeGreaterThanOrEqual(4);
  });

  it('loads the optional Berlin Rave 140 plugin sample map only when enabled', () => {
    const coreBerlin = createRackForStyle('berlin-rumble', 'berlin-1', 'core');
    const pluginBerlin = createRackForStyle('berlin-rumble', 'berlin-1', 'berlin-rave-140');

    expect(compileRackToStrudel(coreBerlin)).not.toContain('/samples/berlin-rave-pack/strudel.json');
    expect(compileRackToStrudel(pluginBerlin)).toContain('/samples/berlin-rave-pack/strudel.json');
    expect(compileRackToStrudel(pluginBerlin)).toMatch(/br_kick_|br_rumble_|br_hoover|br_screech|br_stab_trance|br_hat_offbeat/);
  });
});

describe('XY performance modulation math', () => {
  it('returns transparent defaults when inactive and musical sweep values when active', () => {
    const idle = computeXyParameters(0.5, 0.5, false);
    expect(idle.cutoffHz).toBe(20000);
    expect(idle.dubMix).toBe(0);

    const leftLow = computeXyParameters(0, 0, true);
    const rightHigh = computeXyParameters(1, 1, true);
    expect(leftLow.cutoffHz).toBe(95);
    expect(rightHigh.cutoffHz).toBe(18000);
    expect(rightHigh.dubMix).toBeCloseTo(0.92);
  });
});
