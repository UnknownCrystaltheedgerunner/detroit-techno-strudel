import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import type { TimelineSnapshot } from '../timeline/usePieceTimeline';
import type { VisualHint, VisualModeId } from '../types/music';
import { fragmentShaders, vertexShader } from './shaders';

interface VisualStageProps {
  mode: VisualModeId;
  snapshot: TimelineSnapshot;
  snapshotRef?: MutableRefObject<TimelineSnapshot>;
  visualHints?: VisualHint[];
  isPlaying?: boolean;
  glassLayoutKey?: string;
}

interface GlassRect {
  x: number;
  y: number;
  z: number;
  w: number;
}

function readGlassRect(selector: string, viewportWidth: number, viewportHeight: number): GlassRect {
  const element = document.querySelector(selector);
  if (!element || viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: 0, y: 0, z: 0, w: 0 };
  }
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0, z: 0, w: 0 };
  }
  return {
    x: rect.left / viewportWidth,
    y: 1 - rect.bottom / viewportHeight,
    z: rect.right / viewportWidth,
    w: 1 - rect.top / viewportHeight,
  };
}

const labels: Record<VisualModeId, string> = {
  'thermal-fluid': 'Thermal Fluid',
};

function getHintPulse(time: number, visualHints: VisualHint[]) {
  return visualHints.reduce((pulse, hint) => {
    const age = time - hint.at;

    if (age < 0 || age > 2.4) {
      return pulse;
    }

    const decay = 1 - age / 2.4;
    return Math.max(pulse, hint.strength * decay);
  }, 0);
}

export function VisualStage({
  mode,
  snapshot,
  snapshotRef,
  visualHints = [],
  isPlaying = false,
  glassLayoutKey = '',
}: VisualStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackSnapshotRef = useRef(snapshot);
  const visualHintsRef = useRef(visualHints);
  const isPlayingRef = useRef(isPlaying);
  fallbackSnapshotRef.current = snapshot;
  visualHintsRef.current = visualHints;
  isPlayingRef.current = isPlaying;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: snapshot.energy },
      uBeat: { value: snapshot.beatPhase },
      uHint: { value: getHintPulse(snapshot.time, visualHints) },
      uGlassRect0: { value: { x: 0, y: 0, z: 0, w: 0 } },
      uGlassRect1: { value: { x: 0, y: 0, z: 0, w: 0 } },
    }),
    [],
  );

  const syncGlassRects = () => {
    const host = hostRef.current;
    const width = host?.clientWidth || window.innerWidth || 1;
    const height = host?.clientHeight || window.innerHeight || 1;
    uniforms.uGlassRect0.value = readGlassRect('.controls', width, height);
    uniforms.uGlassRect1.value = readGlassRect('.strudel-console', width, height);
  };

  useEffect(() => {
    syncGlassRects();
  }, [glassLayoutKey]);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return undefined;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: false });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      fragmentShader: fragmentShaders[mode],
      uniforms,
      vertexShader,
    });
    const mesh = new THREE.Mesh(geometry, material);
    let frameId = 0;

    scene.add(mesh);
    host.appendChild(renderer.domElement);

    const resize = () => {
      const width = host.clientWidth || window.innerWidth || 1;
      const height = host.clientHeight || window.innerHeight || 1;

      renderer.setPixelRatio(1);
      renderer.setSize(width, height);
      syncGlassRects();
    };

    let lastRenderAt = 0;

    const animate = (now = performance.now()) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }

      const minFrameInterval = isPlayingRef.current ? 1000 / 60 : 1000 / 30;
      if (lastRenderAt === 0 || now - lastRenderAt >= minFrameInterval - 0.5) {
        lastRenderAt = now;
        const currentSnapshot = snapshotRef?.current ?? fallbackSnapshotRef.current;
        uniforms.uTime.value = now / 1000;
        uniforms.uEnergy.value = currentSnapshot.energy;
        uniforms.uBeat.value = currentSnapshot.beatPhase;
        uniforms.uHint.value = getHintPulse(currentSnapshot.time, visualHintsRef.current);
        renderer.render(scene, camera);
      }

      frameId = window.requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (frameId !== 0) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      } else if (frameId === 0) {
        animate();
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => syncGlassRects());
      const controlsEl = document.querySelector('.controls');
      const consoleEl = document.querySelector('.strudel-console');
      if (controlsEl) resizeObserver.observe(controlsEl);
      if (consoleEl) resizeObserver.observe(consoleEl);
    }
    if (!document.hidden) {
      animate();
    }

    return () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.dispose();
      material.dispose();
      geometry.dispose();
      renderer.domElement.remove();
    };
  }, [mode, snapshotRef, uniforms]);

  return <div ref={hostRef} className="visual-stage" aria-label={`${labels[mode]} visual stage`} />;
}
