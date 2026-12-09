import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FRESNEL_VERTEX = `
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const FRESNEL_FRAGMENT = `
varying vec3 vNormal;
varying vec3 vViewPosition;

uniform vec3 uColor;
uniform float uTime;
uniform float uHighlight;
uniform float uPhase;

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);
  float ndotv = max(dot(normal, viewDir), 0.0);

  float fresnel = pow(1.0 - ndotv, 2.0);
  float core = pow(ndotv, 1.6);
  float pulse = 0.88 + 0.12 * sin(uTime * 2.4 + uPhase);

  vec3 coreColor = mix(uColor, vec3(1.0), 0.72);
  vec3 finalColor = (coreColor * core + uColor * fresnel * 1.45) * pulse * (1.0 + uHighlight * 0.55);
  float alpha = clamp(core * 0.95 + fresnel * 0.75, 0.25, 1.0);

  gl_FragColor = vec4(finalColor, alpha);
}
`;

interface FresnelStarNodeProps {
  position: [number, number, number];
  color: string;
  magnitude: number;
  isSelected: boolean;
  isHighlighted: boolean;
  phase: number;
  onClick: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

export const FresnelStarNode: React.FC<FresnelStarNodeProps> = ({
  position,
  color,
  magnitude,
  isSelected,
  isHighlighted,
  phase,
  onClick,
  onPointerOver,
  onPointerOut,
}) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uHighlight: { value: 0 },
      uPhase: { value: phase },
    }),
    [color, phase]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uHighlight.value = isSelected ? 1.4 : isHighlighted ? 0.85 : 0.0;
    }
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 1.1 + phase) * 0.22;
    }
  });

  const radius = (0.48 * magnitude) * (isSelected ? 1.35 : isHighlighted ? 1.18 : 1.0);

  return (
    <group ref={groupRef} position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onPointerOver();
        }}
        onPointerOut={onPointerOut}
      >
        <sphereGeometry args={[radius, 20, 20]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Soft Outer Halo Ring on Selected or Highlighted Star */}
      {(isSelected || isHighlighted) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.45, radius * 1.7, 24]} />
          <meshBasicMaterial
            color={isSelected ? '#fde047' : color}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
