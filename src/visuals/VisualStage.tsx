import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type PointerEvent } from 'react';
import * as THREE from 'three';
import { resetXyModulation, sampleAudioBands, setXyModulation } from '../audio/strudelAudioBridge';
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
  onFluidDragInteract?: () => void;
}

interface GlassRect {
  x: number;
  y: number;
  z: number;
  w: number;
}

interface XyHudState {
  visible: boolean;
  screenX: number;
  screenY: number;
  cutoffLabel: string;
  dubPct: number;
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

function formatCutoff(hz: number): string {
  if (hz >= 1000) {
    return `${(hz / 1000).toFixed(1)}kHz`;
  }
  return `${Math.round(hz)}Hz`;
}

export function VisualStage({
  mode,
  snapshot,
  snapshotRef,
  visualHints = [],
  isPlaying = false,
  glassLayoutKey = '',
  onFluidDragInteract,
}: VisualStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackSnapshotRef = useRef(snapshot);
  const visualHintsRef = useRef(visualHints);
  const isPlayingRef = useRef(isPlaying);
  const pointerStateRef = useRef({ active: false, x: 0.5, y: 0.5, smoothActive: 0 });
  const [xyHud, setXyHud] = useState<XyHudState>({
    visible: false,
    screenX: 0,
    screenY: 0,
    cutoffLabel: '20.0kHz',
    dubPct: 0,
  });

  fallbackSnapshotRef.current = snapshot;
  visualHintsRef.current = visualHints;
  isPlayingRef.current = isPlaying;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: snapshot.energy },
      uBeat: { value: 0 },
      uKick: { value: 0 },
      uHint: { value: getHintPulse(snapshot.time, visualHints) },
      uSub: { value: 0 },
      uMid: { value: 0 },
      uHigh: { value: 0 },
      uTouchPos: { value: { x: 0.5, y: 0.5 } },
      uTouchActive: { value: 0 },
      uGlassRect0: { value: { x: 0, y: 0, z: 0, w: 0 } },
      uGlassRect1: { value: { x: 0, y: 0, z: 0, w: 0 } },
      uGlassRect2: { value: { x: 0, y: 0, z: 0, w: 0 } },
    }),
    [],
  );

  const syncGlassRects = useCallback(() => {
    const host = hostRef.current;
    const width = host?.clientWidth || window.innerWidth || 1;
    const height = host?.clientHeight || window.innerHeight || 1;
    uniforms.uGlassRect0.value = readGlassRect('.controls', width, height);
    uniforms.uGlassRect1.value = readGlassRect('.modular-rack', width, height);
    uniforms.uGlassRect2.value = readGlassRect('.strudel-console.open', width, height);
  }, [uniforms]);

  useEffect(() => {
    syncGlassRects();
    const raf = window.requestAnimationFrame(syncGlassRects);
    return () => window.cancelAnimationFrame(raf);
  }, [glassLayoutKey, syncGlassRects]);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return undefined;
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      fragmentShader: fragmentShaders[mode],
      uniforms,
      vertexShader,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    let frameId = 0;

    scene.add(mesh);
    host.appendChild(renderer.domElement);

    const resize = () => {
      const width = host.clientWidth || window.innerWidth || 1;
      const height = host.clientHeight || window.innerHeight || 1;

      // Thermal Fluid is purely organic low-frequency waves; capping internal buffer <= 960px wide
      // with hardware bilinear stretch looks visually identical while cutting GPU pixel load by ~65-75%!
      const renderScale = Math.min(0.65, 960 / Math.max(1, width));
      const renderWidth = Math.max(320, Math.round(width * renderScale));
      const renderHeight = Math.max(180, Math.round(height * renderScale));

      renderer.setPixelRatio(1);
      renderer.setSize(renderWidth, renderHeight, false);
      syncGlassRects();
    };

    let lastRenderAt = 0;
    // Monotonically integrated flow phase so speed changes or Stop NEVER rewind/jitter the waves
    let flowTime = 0;
    let smoothEnergy = snapshot.energy;
    let smoothSub = 0;
    let smoothMid = 0;
    let smoothHigh = 0;
    let subFloor = 0;
    let smoothKick = 0;
    let smoothBeatPulse = 0;

    const FRAME_INTERVAL_30FPS = 1000 / 30 - 1.5;

    const animate = (now = performance.now()) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }

      if (lastRenderAt === 0 || now - lastRenderAt >= FRAME_INTERVAL_30FPS) {
        const pointer = pointerStateRef.current;
        const dt = lastRenderAt === 0 ? 1 / 30 : Math.min(0.06, Math.max(0.001, (now - lastRenderAt) / 1000));
        lastRenderAt = now;

        const playing = isPlayingRef.current;
        const currentSnapshot = snapshotRef?.current ?? fallbackSnapshotRef.current;
        const bands = sampleAudioBands();

        // Smoothly glide XY touch visual intensity
        const targetTouch = pointer.active ? 1 : 0;
        pointer.smoothActive += (targetTouch - pointer.smoothActive) * (pointer.active ? 0.45 : 0.18);

        // Smoothly ease audio bands down to 0 on Stop so the fluid never twitches
        const targetSub = playing ? bands.sub : 0;
        const targetMid = playing ? bands.mid : 0;
        const targetHigh = playing ? bands.high : 0;
        const targetEnergy = playing
          ? bands.active
            ? Math.max(currentSnapshot.energy * 0.35, bands.energy)
            : currentSnapshot.energy
          : 0.22;

        const lerpRate = (cur: number, tgt: number, up: number, down: number) =>
          cur + (tgt - cur) * (tgt > cur ? up : down);

        smoothSub = lerpRate(smoothSub, targetSub, 0.65, 0.22);
        smoothMid = lerpRate(smoothMid, targetMid, 0.55, 0.22);
        smoothHigh = lerpRate(smoothHigh, targetHigh, 0.6, 0.24);
        smoothEnergy = lerpRate(smoothEnergy, targetEnergy, 0.4, 0.15);

        // Extract crisp transient kick punch above the sustained sub floor + beat-locked impulse
        subFloor = lerpRate(subFloor, targetSub, 0.14, 0.14);
        const audioTransient = Math.min(1, Math.max(0, (targetSub - subFloor) * 3.8));
        // Beat impulse peaks sharply at beatPhase = 0 (on the kick!) and decays quickly
        const beatImpulse = playing ? Math.pow(Math.max(0, 1 - currentSnapshot.beatPhase), 3.4) : 0;
        const kickTarget = playing
          ? Math.min(1, audioTransient * 0.65 + beatImpulse * (bands.active ? 0.35 + targetSub * 0.55 : 0.65))
          : 0;
        smoothKick = lerpRate(smoothKick, kickTarget, 0.8, 0.26);
        smoothBeatPulse = lerpRate(smoothBeatPulse, beatImpulse, 0.72, 0.24);

        // Integrate forward-only flow time: accelerates gently on kicks & XY touch, glides smoothly on stop
        const flowRate = 0.85 + smoothKick * 0.85 + smoothSub * 0.25 + pointer.smoothActive * pointer.y * 0.45;
        flowTime += dt * flowRate;

        uniforms.uTime.value = flowTime;
        uniforms.uEnergy.value = smoothEnergy;
        uniforms.uBeat.value = smoothBeatPulse;
        uniforms.uKick.value = smoothKick;
        uniforms.uHint.value = playing ? getHintPulse(currentSnapshot.time, visualHintsRef.current) : 0;
        uniforms.uSub.value = smoothSub;
        uniforms.uMid.value = smoothMid;
        uniforms.uHigh.value = smoothHigh;
        uniforms.uTouchPos.value = { x: pointer.x, y: pointer.y };
        uniforms.uTouchActive.value = pointer.smoothActive;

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
      const selectors = ['.controls', '.modular-rack', '.strudel-console'];
      selectors.forEach((selector) => {
        const el = document.querySelector(selector);
        if (el) resizeObserver?.observe(el);
      });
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
      resetXyModulation();
      renderer.dispose();
      material.dispose();
      geometry.dispose();
      renderer.domElement.remove();
    };
  }, [mode, snapshotRef, syncGlassRects, uniforms]);

  const updatePointerMod = useCallback((clientX: number, clientY: number) => {
    const host = hostRef.current;
    const width = host?.clientWidth || window.innerWidth || 1;
    const height = host?.clientHeight || window.innerHeight || 1;
    const x = Math.min(Math.max(clientX / width, 0), 1);
    const y = Math.min(Math.max(1 - clientY / height, 0), 1);

    pointerStateRef.current.active = true;
    pointerStateRef.current.x = x;
    pointerStateRef.current.y = y;

    const readout = setXyModulation(x, y, true);
    setXyHud({
      visible: true,
      screenX: clientX,
      screenY: clientY,
      cutoffLabel: formatCutoff(readout.cutoffHz),
      dubPct: Math.round((readout.dubMix / 0.92) * 100),
    });
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updatePointerMod(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerStateRef.current.active) {
      return;
    }
    onFluidDragInteract?.();
    updatePointerMod(event.clientX, event.clientY);
  };

  const handlePointerEnd = () => {
    if (!pointerStateRef.current.active) {
      return;
    }
    pointerStateRef.current.active = false;
    resetXyModulation();
    setXyHud((current) => ({ ...current, visible: false }));
  };

  return (
    <div
      ref={hostRef}
      className={`visual-stage${xyHud.visible ? ' xy-active' : ''}`}
      aria-label={`${labels[mode]} visual stage`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      {xyHud.visible ? (
        <div className="xy-hud" aria-hidden="true">
          <div className="xy-crosshair-v" style={{ left: `${xyHud.screenX}px` }} />
          <div className="xy-crosshair-h" style={{ top: `${xyHud.screenY}px` }} />
          <div
            className="xy-readout"
            style={{
              left: `${Math.min(xyHud.screenX + 16, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 210)}px`,
              top: `${Math.max(xyHud.screenY - 38, 84)}px`,
            }}
          >
            <span>LPF {xyHud.cutoffLabel}</span>
            <span>DUB {xyHud.dubPct}%</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
