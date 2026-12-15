import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { lavaFragmentShader, lavaVertexShader } from './lavaShaders';

interface LavaLampStageProps {
  primaryColor: string;
  secondaryColor: string;
  speed: number;
  viscosity: number;
  glow: number;
  isPaused: boolean;
}

function getLampLayout(width: number, height: number) {
  const isMobile = width <= 860;
  const lampWidth = Math.min(width * (isMobile ? 0.72 : 0.42), isMobile ? 320 : 360);
  const lampHeight = Math.min(height * (isMobile ? 0.7 : 0.78), isMobile ? 640 : 760);
  const top = height * (isMobile ? 0.09 : 0.07);
  const centerYFromTop = top + lampHeight / 2;

  return {
    center: new THREE.Vector2(0.5, 1 - centerYFromTop / height),
    size: new THREE.Vector2(lampWidth / width, lampHeight / height),
  };
}

export function LavaLampStage({ primaryColor, secondaryColor, speed, viscosity, glow, isPaused }: LavaLampStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uViscosity: { value: viscosity },
      uGlow: { value: glow },
      uPrimaryColor: { value: new THREE.Color(primaryColor) },
      uSecondaryColor: { value: new THREE.Color(secondaryColor) },
      uLampSize: { value: new THREE.Vector2(0.25, 0.78) },
      uLampCenter: { value: new THREE.Vector2(0.5, 0.54) },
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
      fragmentShader: lavaFragmentShader,
      uniforms,
      vertexShader: lavaVertexShader,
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

      const layout = getLampLayout(width, height);
      uniforms.uLampSize.value.copy(layout.size);
      uniforms.uLampCenter.value.copy(layout.center);
    };

    const animate = (now: number) => {
      const previousFrame = lastFrameRef.current || now;
      const deltaSeconds = Math.min((now - previousFrame) / 1000, 0.05);

      lastFrameRef.current = now;

      if (!isPaused) {
        elapsedRef.current += deltaSeconds;
      }

      uniforms.uTime.value = elapsedRef.current;
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      material.dispose();
      geometry.dispose();
      renderer.domElement.remove();
    };
  }, [isPaused, uniforms]);

  useEffect(() => {
    uniforms.uSpeed.value = speed;
    uniforms.uViscosity.value = viscosity;
    uniforms.uGlow.value = glow;
    uniforms.uPrimaryColor.value.set(primaryColor);
    uniforms.uSecondaryColor.value.set(secondaryColor);
  }, [glow, primaryColor, secondaryColor, speed, uniforms, viscosity]);

  return <div ref={hostRef} className="lava-stage" aria-label="Cylindrical lava lamp visual stage" />;
}
