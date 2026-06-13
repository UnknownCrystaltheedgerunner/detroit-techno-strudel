import { describe, expect, it } from 'vitest';
import { getTimelineSnapshot } from './usePieceTimeline';

describe('getTimelineSnapshot', () => {
  it('returns timeline state for a timestamp in the peak section', () => {
    const snapshot = getTimelineSnapshot(22, 45);

    expect(snapshot.time).toBe(22);
    expect(snapshot.duration).toBe(45);
    expect(snapshot.progress).toBeCloseTo(22 / 45);
    expect(snapshot.section.id).toBe('peak');
    expect(snapshot.beatPhase).toBeGreaterThanOrEqual(0);
    expect(snapshot.beatPhase).toBeLessThan(1);
  });

  it('clamps timestamps beyond the duration to the outro', () => {
    const snapshot = getTimelineSnapshot(80, 45);

    expect(snapshot.time).toBe(45);
    expect(snapshot.duration).toBe(45);
    expect(snapshot.progress).toBe(1);
    expect(snapshot.section.id).toBe('outro');
  });

  it('clamps negative timestamps to the intro', () => {
    const snapshot = getTimelineSnapshot(-12, 45);

    expect(snapshot.time).toBe(0);
    expect(snapshot.progress).toBe(0);
    expect(snapshot.section.id).toBe('intro');
  });
});
