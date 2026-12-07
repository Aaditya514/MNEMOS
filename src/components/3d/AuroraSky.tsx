import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

const AURORA_VERTEX = `
varying vec2 vUv;
uniform float uTime;

void main() {
  vUv = uv;
  vec3 pos = position;
  pos.z += sin(pos.x * 0.08 + uTime * 0.45) * 3.5;
  pos.y += cos(pos.x * 0.05 + uTime * 0.3) * 1.4;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const AURORA_FRAGMENT = `
varying vec2 vUv;
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float wave1 = noise(vec2(vUv.x * 6.0 + uTime * 0.12, vUv.y * 2.0 - uTime * 0.06));
  float wave2 = noise(vec2(vUv.x * 11.0 - uTime * 0.16, vUv.y * 3.0 + uTime * 0.05));
  float ribbons = smoothstep(0.24, 0.85, wave1 * 0.65 + wave2 * 0.45);

  float vertFade = sin(vUv.y * 3.14159);
  vertFade = pow(max(0.0, vertFade), 1.25);

  vec3 emerald = vec3(0.18, 0.98, 0.72);
  vec3 violet = vec3(0.78, 0.35, 0.96);
  vec3 color = mix(emerald, violet, smoothstep(0.25, 0.82, vUv.y + wave2 * 0.2));

  float alpha = ribbons * vertFade * 0.72;
  gl_FragColor = vec4(color, alpha);
}
`;

function createStarSprite(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(224,242,254,0.7)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const AuroraSky: React.FC = () => {
  const { timeOfDay } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';

  const auroraMat1 = useRef<THREE.ShaderMaterial>(null);
  const auroraMat2 = useRef<THREE.ShaderMaterial>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starTexture = useMemo(() => createStarSprite(), []);

  const starPositions = useMemo(() => {
    const count = 1600;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 90 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.max(8, r * Math.cos(phi));
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  const uniforms1 = useMemo(() => ({ uTime: { value: 0 } }), []);
  const uniforms2 = useMemo(() => ({ uTime: { value: 12.5 } }), []);

  useFrame((state, delta) => {
    if (isMorning) return;
    const t = state.clock.elapsedTime;
    if (auroraMat1.current) auroraMat1.current.uniforms.uTime.value = t;
    if (auroraMat2.current) auroraMat2.current.uniforms.uTime.value = t + 12.5;
    if (starsRef.current) starsRef.current.rotation.y += delta * 0.004;
  });

  if (isMorning) {
    return (
      <group>
        {/* Warm Golden Morning Sun Rising Over the Fjord Mountains */}
        <group position={[28, 32, -82]}>
          <mesh>
            <sphereGeometry args={[7.0, 24, 24]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh scale={1.9}>
            <sphereGeometry args={[7.0, 24, 24]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.24} />
          </mesh>
        </group>

        {/* Soft Drifting Morning Clouds */}
        {[
          [-32, 26, -54, 18, 4.5],
          [8, 30, -64, 24, 5.2],
          [44, 25, -48, 20, 4.0],
        ].map(([x, y, z, w, h], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[w, h * 0.45, 4.5]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      {/* Natural Nordic Night Background Stars (horizon & sky only) */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.7}
          map={starTexture}
          color="#e2e8f0"
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Primary Aurora Borealis Curtain Lowered Into Fjord Horizon Frame */}
      <mesh position={[-8, 26, -62]} rotation={[0.14, 0.25, 0]}>
        <planeGeometry args={[145, 32, 48, 12]} />
        <shaderMaterial
          ref={auroraMat1}
          vertexShader={AURORA_VERTEX}
          fragmentShader={AURORA_FRAGMENT}
          uniforms={uniforms1}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Secondary Aurora Curtain */}
      <mesh position={[22, 29, -68]} rotation={[0.16, -0.22, 0.04]}>
        <planeGeometry args={[135, 28, 48, 12]} />
        <shaderMaterial
          ref={auroraMat2}
          vertexShader={AURORA_VERTEX}
          fragmentShader={AURORA_FRAGMENT}
          uniforms={uniforms2}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
