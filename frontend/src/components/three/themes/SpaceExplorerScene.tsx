import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  primaryColor: string;
  accentColor: string;
  speed: number;
  style: string;
}

export const SpaceExplorerScene: React.FC<SceneProps> = ({ primaryColor, accentColor, speed, style }) => {
  const planetRef = useRef<THREE.Mesh>(null);
  const moonPivot = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const s = delta * speed;
    if (planetRef.current) {
      planetRef.current.rotation.y += s * 0.25;
    }
    if (moonPivot.current) {
      moonPivot.current.rotation.y += s * (style === 'warp' ? 0.9 : 0.45);
    }
    if (ringsRef.current) {
      ringsRef.current.rotation.z += s * 0.12;
    }
  });

  return (
    <group>
      <pointLight position={[5, 4, 5]} intensity={50} color={accentColor} />
      <pointLight position={[-6, -3, 2]} intensity={25} color={primaryColor} />
      <Stars
        radius={45}
        depth={40}
        count={2600}
        factor={4}
        saturation={0.5}
        fade
        speed={style === 'warp' ? 2.2 * speed : 0.8 * speed}
      />

      <Float speed={1.1 * speed} floatIntensity={0.6}>
        <group position={[2.2, 0.2, -1.2]}>
          <mesh ref={planetRef}>
            <sphereGeometry args={[1.15, 48, 48]} />
            <meshStandardMaterial
              color={primaryColor}
              emissive={primaryColor}
              emissiveIntensity={0.28}
              roughness={0.55}
              metalness={0.35}
            />
          </mesh>
          <mesh ref={ringsRef} rotation={[Math.PI / 2.6, 0.2, 0]}>
            <ringGeometry args={[1.55, 2.25, 72]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={0.35}
              side={THREE.DoubleSide}
              transparent
              opacity={0.68}
            />
          </mesh>
          <group ref={moonPivot}>
            <mesh position={[2.6, 0.3, 0]}>
              <sphereGeometry args={[0.24, 24, 24]} />
              <meshStandardMaterial color="#e2e8f0" emissive={accentColor} emissiveIntensity={0.3} />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
};
