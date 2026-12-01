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
  float ribbons = smoothstep(0.28, 0.88, wave1 * 0.65 + wave2 * 0.45);

  float vertFade = sin(vUv.y * 3.14159);
  vertFade = pow(max(0.0, vertFade), 1.35);

  vec3 emerald = vec3(0.15, 0.95, 0.68);
  vec3 violet = vec3(0.75, 0.32, 0.95);
  vec3 color = mix(emerald, violet, smoothstep(0.25, 0.82, vUv.y + wave2 * 0.2));

  float alpha = ribbons * vertFade * 0.58;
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
    const count = 1800;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 95 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.max(12, r * Math.cos(phi));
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
        <group position={[36, 42, -88]}>
          <mesh>
            <sphereGeometry args={[7.5, 24, 24]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh scale={1.85}>
            <sphereGeometry args={[7.5, 24, 24]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.22} />
          </mesh>
        </group>

        {/* Soft Drifting Morning Clouds */}
        {[
          [-32, 34, -52, 16, 4.5],
          [12, 38, -62, 22, 5.2],
          [48, 32, -45, 18, 4.0],
        ].map(([x, y, z, w, h], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[w, h * 0.45, 4.5]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.52} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      {/* Twilight Starfield */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.75}
          map={starTexture}
          color="#e2e8f0"
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Primary Aurora Borealis Ribbon over the Fjord */}
      <mesh position={[-12, 46, -68]} rotation={[0.18, 0.25, 0]}>
        <planeGeometry args={[140, 36, 48, 12]} />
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
      <mesh position={[18, 52, -78]} rotation={[0.22, -0.2, 0.05]}>
        <planeGeometry args={[130, 32, 48, 12]} />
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
