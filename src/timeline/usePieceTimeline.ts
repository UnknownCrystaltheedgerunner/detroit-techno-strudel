import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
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
  const snapshotRef: MutableRefObject<TimelineSnapshot> = useRef(getTimelineSnapshot(0, duration, bpm));
  const [section, setSection] = useState<ArrangementSection>(() => snapshotRef.current.section);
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
    const resetSnapshot = getTimelineSnapshot(0, latestConfigRef.current.duration, latestConfigRef.current.bpm);
    snapshotRef.current = resetSnapshot;
    setIsPlaying(false);
    setSection((current) => (current.id === resetSnapshot.section.id ? current : resetSnapshot.section));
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
      const prevSectionId = snapshotRef.current.section.id;
      snapshotRef.current = nextSnapshot;

      if (nextSnapshot.section.id !== prevSectionId) {
        setSection(nextSnapshot.section);
      }

      if (nextSnapshot.time >= nextSnapshot.duration) {
        startedAtRef.current = null;
        animationFrameRef.current = null;
        setIsPlaying(false);
        setSection((current) => (current.id === nextSnapshot.section.id ? current : nextSnapshot.section));
        onCompleteRef.current?.();
        return;
      }

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);
  }, [cancelAnimationFrameLoop]);

  useEffect(() => {
    if (!isPlaying) {
      const updated = getTimelineSnapshot(snapshotRef.current.time, duration, bpm);
      snapshotRef.current = updated;
      setSection((current) => (current.id === updated.section.id ? current : updated.section));
    }
  }, [bpm, duration, isPlaying]);

  useEffect(() => cancelAnimationFrameLoop, [cancelAnimationFrameLoop]);

  return {
    isPlaying,
    get snapshot() {
      return snapshotRef.current;
    },
    snapshotRef,
    section,
    play,
    stop,
  };
}
