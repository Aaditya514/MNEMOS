import React from 'react';

export const GroundRoom: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Floating Space-Office Base Platform */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[24, 0.4, 20]} />
        <meshStandardMaterial color="#1e1510" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Warm Parquet Floor Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[23.2, 19.2]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.55} metalness={0.1} />
      </mesh>

      {/* Subtle Floor Planks / Grid Accent */}
      <gridHelper args={[23, 16, '#784e2e', '#472c18']} position={[0, 0.02, 0]} />

      {/* Glowing Cyber-Luxury Perimeter Trim */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[24.15, 0.08, 20.15]} />
        <meshBasicMaterial color="#0284c7" transparent opacity={0.45} wireframe />
      </mesh>

      {/* Floating Wooden Entrance Steps */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[0, -0.35 - step * 0.35, 10.7 + step * 0.75]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[5.5, 0.16, 0.6]} />
          <meshStandardMaterial color="#6b4423" roughness={0.6} />
        </mesh>
      ))}

      {/* Glass Studio Walls & Dark Steel Frames */}
      <group>
        {/* Back Glass Wall */}
        <mesh position={[0, 4.2, -9.6]}>
          <boxGeometry args={[23.2, 8.4, 0.12]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.28} roughness={0.1} metalness={0.8} />
        </mesh>
        {/* Left Glass Wall */}
        <mesh position={[-11.6, 4.2, 0]}>
          <boxGeometry args={[0.12, 8.4, 19.2]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.22} roughness={0.1} metalness={0.8} />
        </mesh>
        {/* Right Glass Wall */}
        <mesh position={[11.6, 4.2, 0]}>
          <boxGeometry args={[0.12, 8.4, 19.2]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.22} roughness={0.1} metalness={0.8} />
        </mesh>
        {/* Structural Steel Frame Beams */}
        {[-11.6, -4, 4, 11.6].map((xPos) => (
          <mesh key={xPos} position={[xPos, 4.2, -9.6]}>
            <boxGeometry args={[0.18, 8.5, 0.22]} />
            <meshStandardMaterial color="#090d16" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
        {/* Top Roof Frame Rim */}
        <mesh position={[0, 8.4, -9.6]}>
          <boxGeometry args={[23.6, 0.2, 0.25]} />
          <meshStandardMaterial color="#090d16" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Station 1: Builder Work Desk (Center-Back) */}
      <group position={[0, 0, -4.5]}>
        {/* Desk Top */}
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 0.16, 2.2]} />
          <meshStandardMaterial color="#7c4d2b" roughness={0.45} />
        </mesh>
        {/* Desk Legs */}
        {[-2.3, 2.3].map((lx) =>
          [-0.9, 0.9].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.75, lz]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 1.5]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} />
            </mesh>
          ))
        )}
        {/* Wide Ultrawide Monitor */}
        <mesh position={[0, 2.3, -0.55]}>
          <boxGeometry args={[2.6, 1.1, 0.07]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.85} />
        </mesh>
        {/* Cozy Pink Mushroom Lamp on Desk */}
        <group position={[-1.8, 1.58, 0.2]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.36, 16]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.32, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={0.6} />
          </mesh>
          <pointLight position={[0, 0.5, 0]} color="#f472b6" intensity={1.2} distance={5} />
        </group>
      </group>

      {/* Station 2: Bookshelf & Knowledge Archive (Right Side) */}
      <group position={[7.8, 0, -5.5]}>
        <mesh position={[0, 2.6, 0]} castShadow>
          <boxGeometry args={[3.6, 5.2, 1.0]} />
          <meshStandardMaterial color="#4a2e1b" roughness={0.7} />
        </mesh>
        {/* Colorful Book Spines */}
        {[-1.1, 0, 1.1].map((rowY, rIdx) => (
          <mesh key={rIdx} position={[0, 2.6 + rowY, 0.48]}>
            <boxGeometry args={[3.1, 0.55, 0.12]} />
            <meshStandardMaterial
              color={rIdx === 0 ? '#38bdf8' : rIdx === 1 ? '#fbbf24' : '#34d399'}
              emissive={rIdx === 0 ? '#0284c7' : rIdx === 1 ? '#d97706' : '#059669'}
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Station 3: Lounge & Vinyl / Fish Tank Corner (Left Side) */}
      <group position={[-7.5, 0, -2.0]}>
        {/* Credenza */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[2.8, 1.2, 1.4]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.6} />
        </mesh>
        {/* Glowing Cyan Aquarium / Transcript Tank */}
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[1.8, 1.0, 1.0]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={0.5}
            transparent
            opacity={0.7}
          />
        </mesh>
        <pointLight position={[0, 2.2, 0.4]} color="#22d3ee" intensity={1.4} distance={6} />
      </group>

      {/* Stylized Indoor Greenery & Cozy Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.5]} receiveShadow>
        <planeGeometry args={[8.5, 5.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>
      {[
        [-9.5, 7.5],
        [9.5, 7.5],
        [-9.5, -7.5],
        [9.5, -7.5],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.4, 0.9, 16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <dodecahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Stylized 3D Builder Avatar standing near the Desk */}
      <group position={[2.8, 0, -1.8]}>
        {/* Legs */}
        <mesh position={[-0.18, 0.55, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.7, 8, 12]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0.18, 0.55, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.7, 8, 12]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        {/* Torso / Jacket */}
        <mesh position={[0, 1.45, 0]} castShadow>
          <capsuleGeometry args={[0.32, 0.7, 8, 16]} />
          <meshStandardMaterial color="#3b2f2f" roughness={0.5} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 2.32, 0]} castShadow>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial color="#fcd5b5" roughness={0.5} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 2.42, -0.05]}>
          <sphereGeometry args={[0.36, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1e1b18" />
        </mesh>
      </group>
    </group>
  );
};
