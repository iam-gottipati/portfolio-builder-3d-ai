import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  primaryColor: string;
  accentColor: string;
  speed: number;
  style: string;
}

export const MinimalProScene: React.FC<SceneProps> = ({ primaryColor, accentColor, speed, style }) => {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const s = delta * speed * 0.5;
    if (ring1.current) {
      ring1.current.rotation.y += s * 0.5;
      ring1.current.rotation.x += s * 0.2;
    }
    if (ring2.current) {
      ring2.current.rotation.z -= s * 0.4;
      if (style === 'pulse') {
        const sc = 1 + Math.sin(state.clock.elapsedTime * speed) * 0.04;
        ring2.current.scale.setScalar(sc);
      }
    }
  });

  return (
    <group>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 6, 4]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={14} color={accentColor} />

      <Float speed={1.0 * speed} floatIntensity={0.45}>
        <group position={[2.4, 0.1, -1.5]}>
          <mesh ref={ring1}>
            <torusGeometry args={[1.45, 0.04, 24, 120]} />
            <meshStandardMaterial color={accentColor} roughness={0.15} metalness={0.6} />
          </mesh>
          <mesh ref={ring2} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[1.05, 0.03, 24, 120]} />
            <meshStandardMaterial color={primaryColor} roughness={0.25} metalness={0.5} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.45, 48, 48]} />
            <meshPhysicalMaterial
              color="#ffffff"
              roughness={0.08}
              metalness={0.1}
              transmission={0.65}
              thickness={0.6}
            />
          </mesh>
        </group>
      </Float>
    </group>
  );
};
