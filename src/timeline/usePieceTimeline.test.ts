import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTimelineSnapshot, usePieceTimeline } from './usePieceTimeline';

function createAnimationFrameMock() {
  let nextFrameId = 1;
  const callbacks = new Map<number, FrameRequestCallback>();

  const requestAnimationFrame = vi.fn((callback: FrameRequestCallback) => {
    const frameId = nextFrameId;
    nextFrameId += 1;
    callbacks.set(frameId, callback);
    return frameId;
  });

  const cancelAnimationFrame = vi.fn((frameId: number) => {
    callbacks.delete(frameId);
  });

  return {
    requestAnimationFrame,
    cancelAnimationFrame,
    pendingFrameCount: () => callbacks.size,
    step: (now: number) => {
      const nextCallbacks = [...callbacks.entries()];
      callbacks.clear();
      nextCallbacks.forEach(([, callback]) => callback(now));
    },
  };
}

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

describe('usePieceTimeline', () => {
  let animationFrameMock: ReturnType<typeof createAnimationFrameMock>;
  let performanceNowSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    animationFrameMock = createAnimationFrameMock();
    performanceNowSpy = vi.spyOn(performance, 'now').mockReturnValue(0);
    vi.stubGlobal('requestAnimationFrame', animationFrameMock.requestAnimationFrame);
    vi.stubGlobal('cancelAnimationFrame', animationFrameMock.cancelAnimationFrame);
  });

  afterEach(() => {
    performanceNowSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it('plays and stops while resetting the snapshot', () => {
    const { result } = renderHook(() => usePieceTimeline(45, 136));

    act(() => {
      result.current.play();
    });
    act(() => {
      animationFrameMock.step(1000);
    });

    expect(result.current.isPlaying).toBe(true);
    expect(result.current.snapshot.time).toBe(1);

    act(() => {
      result.current.stop();
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.snapshot.time).toBe(0);
    expect(result.current.snapshot.progress).toBe(0);
    expect(animationFrameMock.pendingFrameCount()).toBe(0);
  });

  it('automatically completes at the configured duration', () => {
    const { result } = renderHook(() => usePieceTimeline(1, 136));

    act(() => {
      result.current.play();
    });
    act(() => {
      animationFrameMock.step(1200);
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.snapshot.time).toBe(1);
    expect(result.current.snapshot.progress).toBe(1);
    expect(animationFrameMock.pendingFrameCount()).toBe(0);
  });

  it('calls onComplete when playback reaches the configured duration', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => usePieceTimeline(1, 136, onComplete));

    act(() => {
      result.current.play();
    });
    act(() => {
      animationFrameMock.step(1200);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('cancels pending animation frames on unmount', () => {
    const { result, unmount } = renderHook(() => usePieceTimeline());

    act(() => {
      result.current.play();
    });

    expect(animationFrameMock.pendingFrameCount()).toBe(1);

    unmount();

    expect(animationFrameMock.cancelAnimationFrame).toHaveBeenCalledTimes(1);
    expect(animationFrameMock.pendingFrameCount()).toBe(0);
  });

  it('does not continue updating after stop', () => {
    const { result } = renderHook(() => usePieceTimeline(45, 136));

    act(() => {
      result.current.play();
    });
    act(() => {
      result.current.stop();
    });
    act(() => {
      animationFrameMock.step(5000);
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.snapshot.time).toBe(0);
    expect(animationFrameMock.pendingFrameCount()).toBe(0);
  });

  it('uses changed duration and bpm while playback is running', () => {
    const { result, rerender } = renderHook(({ duration, bpm }) => usePieceTimeline(duration, bpm), {
      initialProps: { duration: 45, bpm: 120 },
    });

    act(() => {
      result.current.play();
    });
    rerender({ duration: 1, bpm: 60 });
    act(() => {
      animationFrameMock.step(1500);
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.snapshot.duration).toBe(1);
    expect(result.current.snapshot.time).toBe(1);
    expect(result.current.snapshot.progress).toBe(1);
    expect(result.current.snapshot.beatPhase).toBe(0);
  });
});
