import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimelineSnapshot } from '../timeline/usePieceTimeline';
import type { VisualHint, VisualModeId } from '../types/music';
import { fragmentShaders, vertexShader } from './shaders';

interface VisualStageProps {
  mode: VisualModeId;
  snapshot: TimelineSnapshot;
  visualHints?: VisualHint[];
}

const labels: Record<VisualModeId, string> = {
  'thermal-fluid': 'Thermal Fluid',
  'assembly-ghost': 'Assembly Ghost',
  'signal-organism': 'Signal Organism',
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

export function VisualStage({ mode, snapshot, visualHints = [] }: VisualStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: snapshot.energy },
      uBeat: { value: snapshot.beatPhase },
      uHint: { value: getHintPulse(snapshot.time, visualHints) },
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return undefined;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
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

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
    };

    const animate = () => {
      uniforms.uTime.value = performance.now() / 1000;
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      material.dispose();
      geometry.dispose();
      renderer.domElement.remove();
    };
  }, [mode, uniforms]);

  useEffect(() => {
    uniforms.uEnergy.value = snapshot.energy;
    uniforms.uBeat.value = snapshot.beatPhase;
    uniforms.uHint.value = getHintPulse(snapshot.time, visualHints);
  }, [snapshot.beatPhase, snapshot.energy, snapshot.time, uniforms, visualHints]);

  return <div ref={hostRef} className="visual-stage" aria-label={`${labels[mode]} visual stage`} />;
}
