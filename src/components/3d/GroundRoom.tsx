import React from 'react';

export const GroundRoom: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Floor with subtle grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0b1021" roughness={0.8} metalness={0.2} />
      </mesh>
      
      {/* Decorative Grid Lines */}
      <gridHelper args={[40, 20, '#1e293b', '#0f172a']} position={[0, 0.01, 0]} />

      {/* Stylized Work Desk Anchor */}
      <group position={[0, 0, 0]}>
        {/* Table top */}
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4, 0.15, 2]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
        {/* Table legs */}
        <mesh position={[-1.8, 0.7, -0.8]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.4]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[1.8, 0.7, -0.8]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.4]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[-1.8, 0.7, 0.8]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.4]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[1.8, 0.7, 0.8]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.4]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* Monitor */}
        <mesh position={[0, 1.9, -0.5]}>
          <boxGeometry args={[1.6, 0.9, 0.05]} />
          <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Ambient Room Pillars / Glass boundary markers */}
      <mesh position={[-19.5, 6, 0]}>
        <boxGeometry args={[0.2, 12, 40]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.3} />
      </mesh>
      <mesh position={[19.5, 6, 0]}>
        <boxGeometry args={[0.2, 12, 40]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 6, -19.5]}>
        <boxGeometry args={[40, 12, 0.2]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.3} />
      </mesh>
    </group>
  );
};
