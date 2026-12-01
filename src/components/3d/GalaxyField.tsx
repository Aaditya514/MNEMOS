import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CATEGORY_CENTROIDS, CATEGORY_COLORS } from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';

/**
 * Generates a soft radial glow texture on an offscreen canvas for crisp star sprites
 */
function createStarGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface SpiralGalaxyProps {
  centroid: { x: number; y: number; z: number };
  color: string;
  visible: boolean;
  rotationSpeed: number;
}

const SpiralGalaxyCloud: React.FC<SpiralGalaxyProps> = ({
  centroid,
  color,
  visible,
  rotationSpeed,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const starTexture = useMemo(() => createStarGlowTexture(), []);

  const { positions, colors } = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const baseColor = new THREE.Color(color);
    const coreColor = new THREE.Color('#ffffff');

    for (let i = 0; i < count; i++) {
      const arm = i % 2;
      const radius = Math.pow(Math.random(), 0.75) * 18.0;
      const spinAngle = radius * 0.48 + arm * Math.PI;
      const scatterX = (Math.random() - 0.5) * (1.2 + radius * 0.18);
      const scatterY = (Math.random() - 0.5) * (2.6 - radius * 0.06);
      const scatterZ = (Math.random() - 0.5) * (1.2 + radius * 0.18);

      pos[i * 3] = Math.cos(spinAngle) * radius + scatterX;
      pos[i * 3 + 1] = scatterY;
      pos[i * 3 + 2] = Math.sin(spinAngle) * radius + scatterZ;

      const mixed = coreColor.clone().lerp(baseColor, Math.min(1, radius / 10));
      col[i * 3] = mixed.r;
      col[i * 3 + 1] = mixed.g;
      col[i * 3 + 2] = mixed.b;
    }

    return { positions: pos, colors: col };
  }, [color]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  if (!visible) return null;

  return (
    <points ref={pointsRef} position={[centroid.x, centroid.y, centroid.z]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.55}
        map={starTexture}
        vertexColors
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export const GalaxyField: React.FC = () => {
  const { activeCategories } = useKnowledgeStore();
  const bgStarsRef = useRef<THREE.Points>(null);
  const starTexture = useMemo(() => createStarGlowTexture(), []);

  // Deep cosmic ambient starfield surrounding the studio and galaxies
  const bgPositions = useMemo(() => {
    const count = 2200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 65 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (bgStarsRef.current) {
      bgStarsRef.current.rotation.y += delta * 0.005;
    }
  });

  const categories: CategoryType[] = ['ideas', 'reflections', 'conversations', 'knowledge'];

  return (
    <group>
      {/* Infinite Deep Space Background Stars */}
      <points ref={bgStarsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bgPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.65}
          map={starTexture}
          color="#94a3b8"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 4 Spiral Galaxies corresponding to each mental quadrant */}
      {categories.map((cat, idx) => (
        <SpiralGalaxyCloud
          key={cat}
          centroid={CATEGORY_CENTROIDS[cat]}
          color={CATEGORY_COLORS[cat]}
          visible={activeCategories[cat]}
          rotationSpeed={0.03 + idx * 0.006}
        />
      ))}
    </group>
  );
};
