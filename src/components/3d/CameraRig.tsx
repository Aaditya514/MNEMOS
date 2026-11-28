import React, { useRef, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useSpatialStore } from '../../store/useSpatialStore';

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { activeCameraTarget } = useSpatialStore();

  useEffect(() => {
    if (activeCameraTarget && controlsRef.current) {
      controlsRef.current.target.set(
        activeCameraTarget.x,
        activeCameraTarget.y,
        activeCameraTarget.z
      );
      controlsRef.current.update();
    }
  }, [activeCameraTarget]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={2}
      maxDistance={120}
      maxPolarAngle={Math.PI / 2 + 0.1} // Allows looking slightly below horizon
    />
  );
};
