import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { liveBoatState } from '../../game/state/LivePlayerState';

function createOakPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5e3a22';
    ctx.fillRect(0, 0, 512, 512);

    const plankCount = 10;
    const plankH = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const shade = i % 2 === 0 ? '#694227' : '#57351e';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y + 2, 512, plankH - 3);

      // Wood grain streaks
      ctx.strokeStyle = 'rgba(35, 18, 8, 0.28)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 6; g++) {
        const gy = y + 6 + (g / 6) * (plankH - 10);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((i + g) % 3 - 1) * 3, 340, gy - ((i + g) % 2) * 2, 512, gy);
        ctx.stroke();
      }

      // Clinker plank overlap shadow seam
      ctx.fillStyle = 'rgba(22, 11, 5, 0.65)';
      ctx.fillRect(0, y, 512, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStripedSailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const stripes = 5;
    const stripeW = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#96221b' : '#e5dac2';
      ctx.fillRect(i * stripeW, 0, stripeW + 1, 512);
    }

    // Subtle woven cloth texture & horizontal reefing seams
    ctx.fillStyle = 'rgba(38, 22, 12, 0.08)';
    for (let y = 0; y < 512; y += 6) {
      ctx.fillRect(0, y, 512, 1);
    }
    ctx.fillStyle = 'rgba(40, 22, 12, 0.24)';
    for (let y = 85; y < 512; y += 105) {
      ctx.fillRect(0, y, 512, 3);
    }

    // Weathered edge vignette
    const grad = ctx.createRadialGradient(256, 256, 90, 256, 256, 360);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(38, 22, 10, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hullHalfBeamAt(tNorm: number): number {
  const clamped = Math.min(Math.max(Math.abs(tNorm), 0), 1);
  return Math.pow(Math.cos(clamped * Math.PI * 0.5), 0.72) * 1.45;
}

function buildLongshipHullGeometry(): THREE.BufferGeometry {
  const stations = 28;
  const halfLen = 4.9;
  const profileSteps = 8; // From keel (0) out to port gunwale and starboard gunwale

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Cross-section from port gunwale (-1) -> keel (0) -> starboard gunwale (+1)
  const cols = profileSteps * 2 + 1;

  for (let i = 0; i <= stations; i++) {
    const u = i / stations;
    const tNorm = u * 2 - 1; // -1 (stern) to +1 (bow)
    const z = tNorm * halfLen;
    const halfBeam = hullHalfBeamAt(tNorm);
    const keelY = -0.36 + Math.pow(Math.abs(tNorm), 2.4) * 0.85;
    const sheerY = 0.78 + Math.pow(Math.abs(tNorm), 2.0) * 0.82;

    for (let j = 0; j < cols; j++) {
      const s = (j - profileSteps) / profileSteps; // -1 .. +1
      const absS = Math.abs(s);
      const x = Math.sign(s) * Math.pow(absS, 0.82) * halfBeam;
      const y = keelY + Math.pow(absS, 1.55) * (sheerY - keelY);
      positions.push(x, y, z);
      uvs.push(u * 2, absS);
    }
  }

  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      const d = i * cols + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSolidDeckGeometry(): THREE.BufferGeometry {
  const stations = 22;
  const halfLen = 4.35;
  const deckY = 0.28;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= stations; i++) {
    const u = i / stations;
    const tNorm = u * 2 - 1;
    const z = tNorm * halfLen;
    const w = hullHalfBeamAt((z / 4.9)) * 0.88;
    positions.push(-w, deckY, z);
    positions.push(w, deckY, z);
    uvs.push(0, u * 3);
    uvs.push(1, u * 3);
  }

  for (let i = 0; i < stations; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildBillowingSailGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(3.75, 3.25, 18, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = (x + 1.875) / 3.75; // 0..1
    const ny = (y + 1.625) / 3.25; // 0..1
    const belly = Math.sin(nx * Math.PI) * Math.sin(ny * Math.PI) * 0.58;
    const sag = -Math.sin(nx * Math.PI) * (1 - ny) * 0.14;
    pos.setZ(i, belly);
    pos.setY(i, y + sag);
  }
  geo.computeVertexNormals();
  return geo;
}

const SHIELD_OFFSETS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];

export const VikingLongshipMesh: React.FC<{ isMorning?: boolean }> = ({ isMorning = false }) => {
  const sailRef = useRef<THREE.Mesh>(null);
  const wakeGroupRef = useRef<THREE.Group>(null);
  const wakeMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const oakTex = useMemo(() => createOakPlankTexture(), []);
  const sailTex = useMemo(() => createStripedSailTexture(), []);
  const hullGeo = useMemo(() => buildLongshipHullGeometry(), []);
  const deckGeo = useMemo(() => buildSolidDeckGeometry(), []);
  const sailGeo = useMemo(() => buildBillowingSailGeometry(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (sailRef.current) {
      sailRef.current.scale.z = 1 + Math.sin(t * 2.1) * 0.06;
    }
    if (wakeGroupRef.current && wakeMatRef.current) {
      const speedRatio = Math.min(Math.abs(liveBoatState.speed) / 8.5, 1.3);
      const active = liveBoatState.boarded && speedRatio > 0.05;
      wakeGroupRef.current.visible = active;
      if (active) {
        wakeGroupRef.current.scale.set(
          0.7 + speedRatio * 0.45,
          1,
          0.6 + speedRatio * 0.8 + Math.sin(t * 6.0) * 0.06
        );
        wakeMatRef.current.opacity = Math.min(0.42, speedRatio * 0.34);
      }
    }
  });

  return (
    <group>
      {/* Clinker-Built Oak Hull */}
      <mesh geometry={hullGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={oakTex}
          roughness={0.78}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Solid Planked Deck Floor */}
      <mesh geometry={deckGeo} receiveShadow>
        <meshStandardMaterial
          map={oakTex}
          color="#b98a63"
          roughness={0.82}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Cross Rowing Benches (Thwarts) */}
      {[-2.5, -1.15, 1.45, 2.7].map((bz) => {
        const w = hullHalfBeamAt(bz / 4.9) * 1.65;
        return (
          <mesh key={bz} position={[0, 0.52, bz]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.1, 0.34]} />
            <meshStandardMaterial color="#4a2b17" roughness={0.82} />
          </mesh>
        );
      })}

      {/* Keel Beam */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <boxGeometry args={[0.16, 0.24, 9.6]} />
        <meshStandardMaterial color="#3c2212" roughness={0.85} />
      </mesh>

      {/* Carved Dragon-Head Bow Stempost (+Z) */}
      <group position={[0, 1.35, 4.7]}>
        <mesh position={[0, 0.45, 0.35]} rotation={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 1.25, 0.34]} />
          <meshStandardMaterial color="#4b2c18" roughness={0.76} />
        </mesh>
        <mesh position={[0, 1.25, 0.62]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 0.95, 0.3]} />
          <meshStandardMaterial color="#58341d" roughness={0.74} />
        </mesh>
        {/* Dorsal Neck Spines */}
        {[0.3, 0.65, 1.0, 1.35].map((sy, idx) => (
          <mesh key={idx} position={[0, sy + 0.15, 0.25 + idx * 0.11]} rotation={[-0.4, 0, 0]} castShadow>
            <coneGeometry args={[0.07, 0.24, 5]} />
            <meshStandardMaterial color="#6e4225" roughness={0.7} />
          </mesh>
        ))}
        {/* Carved Dragon Head */}
        <group position={[0, 1.75, 0.85]}>
          {/* Cranium & Upper Snout */}
          <mesh position={[0, 0.05, 0.16]} castShadow>
            <boxGeometry args={[0.3, 0.28, 0.62]} />
            <meshStandardMaterial color="#5a351d" roughness={0.72} />
          </mesh>
          {/* Open Lower Jaw */}
          <mesh position={[0, -0.14, 0.2]} rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.22, 0.12, 0.48]} />
            <meshStandardMaterial color="#482814" roughness={0.76} />
          </mesh>
          {/* Swept Dragon Horns */}
          <mesh position={[-0.14, 0.24, -0.1]} rotation={[-0.55, 0, 0.22]} castShadow>
            <coneGeometry args={[0.055, 0.34, 6]} />
            <meshStandardMaterial color="#3d2211" roughness={0.7} />
          </mesh>
          <mesh position={[0.14, 0.24, -0.1]} rotation={[-0.55, 0, -0.22]} castShadow>
            <coneGeometry args={[0.055, 0.34, 6]} />
            <meshStandardMaterial color="#3d2211" roughness={0.7} />
          </mesh>
          {/* Amber Carved Eyes */}
          <mesh position={[-0.15, 0.1, 0.18]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.15, 0.1, 0.18]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>

      {/* Curled Serpent Tail Sternpost (-Z) */}
      <group position={[0, 1.35, -4.75]}>
        <mesh position={[0, 0.45, -0.3]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 1.15, 0.3]} />
          <meshStandardMaterial color="#4b2c18" roughness={0.76} />
        </mesh>
        <mesh position={[0, 1.12, -0.45]} rotation={[Math.PI * 0.5, Math.PI * 0.5, 0]} castShadow>
          <torusGeometry args={[0.28, 0.085, 8, 16, Math.PI * 1.45]} />
          <meshStandardMaterial color="#58341d" roughness={0.74} />
        </mesh>
      </group>

      {/* Starboard Steering Oar (Styri) */}
      <group position={[1.05, 0.55, -3.35]} rotation={[0.45, 0, 0.28]}>
        <mesh position={[0, -0.65, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 2.2, 8]} />
          <meshStandardMaterial color="#4a2b17" roughness={0.8} />
        </mesh>
        <mesh position={[0, -1.6, 0]} castShadow>
          <boxGeometry args={[0.06, 0.72, 0.28]} />
          <meshStandardMaterial color="#5c371f" roughness={0.78} />
        </mesh>
      </group>

      {/* Central Mast, Yardarm & Billowing Red-and-White Sail */}
      <group position={[0, 0.28, 0.35]}>
        {/* Main Oak Mast */}
        <mesh position={[0, 2.7, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.135, 5.4, 12]} />
          <meshStandardMaterial color="#5b371e" roughness={0.8} />
        </mesh>
        {/* Cross Yardarm */}
        <mesh position={[0, 4.65, 0.14]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 4.25, 10]} />
          <meshStandardMaterial color="#4e2f19" roughness={0.8} />
        </mesh>
        {/* Billowing Striped Square Sail */}
        <mesh ref={sailRef} geometry={sailGeo} position={[0, 3.0, 0.18]} castShadow receiveShadow>
          <meshStandardMaterial
            map={sailTex}
            roughness={0.86}
            metalness={0.02}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Rigging Stays & Shrouds */}
        {/* Forestay to Bow */}
        <mesh position={[0, 3.05, 2.35]} rotation={[0.72, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 5.85, 6]} />
          <meshStandardMaterial color="#3a2818" roughness={0.9} />
        </mesh>
        {/* Backstay to Stern */}
        <mesh position={[0, 3.05, -2.4]} rotation={[-0.74, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 5.9, 6]} />
          <meshStandardMaterial color="#3a2818" roughness={0.9} />
        </mesh>
        {/* Port & Starboard Shrouds */}
        <mesh position={[-0.68, 2.65, 0]} rotation={[0, 0, -0.27]}>
          <cylinderGeometry args={[0.018, 0.018, 4.95, 6]} />
          <meshStandardMaterial color="#3a2818" roughness={0.9} />
        </mesh>
        <mesh position={[0.68, 2.65, 0]} rotation={[0, 0, 0.27]}>
          <cylinderGeometry args={[0.018, 0.018, 4.95, 6]} />
          <meshStandardMaterial color="#3a2818" roughness={0.9} />
        </mesh>

        {/* Warm Mast Lantern */}
        <mesh position={[0, 1.85, -0.18]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#f59e0b"
            emissiveIntensity={isMorning ? 0.4 : 2.2}
          />
        </mesh>
        {!isMorning && (
          <pointLight position={[0, 1.85, -0.35]} color="#fbbf24" intensity={2.4} distance={10} />
        )}
      </group>

      {/* Round Viking Shields Along Port & Starboard Gunwales */}
      {SHIELD_OFFSETS.map((sz, idx) => {
        const tNorm = sz / 4.9;
        const beam = hullHalfBeamAt(tNorm);
        const sheerY = 0.78 + Math.pow(Math.abs(tNorm), 2.0) * 0.82 - 0.14;
        const color = idx % 2 === 0 ? '#96221b' : '#e5dac2';
        return (
          <React.Fragment key={sz}>
            {/* Port Shield */}
            <group position={[-beam - 0.06, sheerY, sz]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.05, 18]} />
                <meshStandardMaterial color={color} roughness={0.72} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.42, 0.032, 8, 20]} />
                <meshStandardMaterial color="#4b5563" metalness={0.75} roughness={0.38} />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <sphereGeometry args={[0.1, 10, 10]} />
                <meshStandardMaterial color="#6b7280" metalness={0.82} roughness={0.3} />
              </mesh>
            </group>

            {/* Starboard Shield */}
            <group position={[beam + 0.06, sheerY, sz]} rotation={[0, Math.PI / 2, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.05, 18]} />
                <meshStandardMaterial color={color} roughness={0.72} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.42, 0.032, 8, 20]} />
                <meshStandardMaterial color="#4b5563" metalness={0.75} roughness={0.38} />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <sphereGeometry args={[0.1, 10, 10]} />
                <meshStandardMaterial color="#6b7280" metalness={0.82} roughness={0.3} />
              </mesh>
            </group>
          </React.Fragment>
        );
      })}
      {/* Animated Stern Water Wake */}
      <group ref={wakeGroupRef} position={[0, 0.03, -5.1]} visible={false}>
        <mesh position={[-0.95, 0, -2.1]} rotation={[-Math.PI / 2, 0, -0.34]}>
          <planeGeometry args={[0.42, 4.8]} />
          <meshBasicMaterial
            ref={wakeMatRef}
            color="#e0f2fe"
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.95, 0, -2.1]} rotation={[-Math.PI / 2, 0, 0.34]}>
          <planeGeometry args={[0.42, 4.8]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

