import { useCallback, useEffect, useRef, useState } from 'react';
import { getEnergyAtTime, getSectionAtTime } from '../music/sections';
import type { ArrangementSection } from '../types/music';

export interface TimelineSnapshot {
  time: number;
  duration: number;
  progress: number;
  beatPhase: number;
  energy: number;
  section: ArrangementSection;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function getTimelineSnapshot(seconds: number, duration = 45, bpm = 136): TimelineSnapshot {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 45;
  const safeBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 136;
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  const time = clamp(safeSeconds, 0, safeDuration);
  const beats = time * (safeBpm / 60);

  return {
    time,
    duration: safeDuration,
    progress: time / safeDuration,
    beatPhase: beats - Math.floor(beats),
    energy: getEnergyAtTime(time),
    section: getSectionAtTime(time),
  };
}

export function usePieceTimeline(duration = 45, bpm = 136, onComplete?: () => void) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [snapshot, setSnapshot] = useState(() => getTimelineSnapshot(0, duration, bpm));
  const animationFrameRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const latestConfigRef = useRef({ duration, bpm });
  const onCompleteRef = useRef(onComplete);

  latestConfigRef.current = { duration, bpm };
  onCompleteRef.current = onComplete;

  const cancelAnimationFrameLoop = useCallback(() => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrameLoop();
    startedAtRef.current = null;
    setIsPlaying(false);
    setSnapshot(getTimelineSnapshot(0, latestConfigRef.current.duration, latestConfigRef.current.bpm));
  }, [cancelAnimationFrameLoop]);

  const play = useCallback(() => {
    cancelAnimationFrameLoop();
    setIsPlaying(true);
    startedAtRef.current = performance.now();

    const tick = (now: number) => {
      if (startedAtRef.current === null) {
        return;
      }

      const elapsedSeconds = (now - startedAtRef.current) / 1000;
      const nextSnapshot = getTimelineSnapshot(
        elapsedSeconds,
        latestConfigRef.current.duration,
        latestConfigRef.current.bpm,
      );
      setSnapshot(nextSnapshot);

      if (nextSnapshot.time >= nextSnapshot.duration) {
        startedAtRef.current = null;
        animationFrameRef.current = null;
        setIsPlaying(false);
        onCompleteRef.current?.();
        return;
      }

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);
  }, [cancelAnimationFrameLoop]);

  useEffect(() => {
    if (!isPlaying) {
      setSnapshot((currentSnapshot) => getTimelineSnapshot(currentSnapshot.time, duration, bpm));
    }
  }, [bpm, duration, isPlaying]);

  useEffect(() => cancelAnimationFrameLoop, [cancelAnimationFrameLoop]);

  return {
    isPlaying,
    snapshot,
    play,
    stop,
  };
}
