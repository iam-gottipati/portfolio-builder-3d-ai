import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  primaryColor: string;
  accentColor: string;
  speed: number;
  style: string;
}

export const CreativeProScene: React.FC<SceneProps> = ({ primaryColor, accentColor, speed, style }) => {
  const blobRef = useRef<THREE.Mesh>(null);
  const torusRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const s = delta * speed;
    if (blobRef.current) {
      blobRef.current.rotation.y += s * 0.3;
      if (style === 'orbital') {
        blobRef.current.position.y = Math.sin(state.clock.elapsedTime * speed) * 0.25;
      }
    }
    if (torusRef.current) {
      torusRef.current.rotation.x += s * 0.35;
      torusRef.current.rotation.y -= s * 0.2;
    }
  });

  return (
    <group>
      <pointLight position={[4, 5, 4]} intensity={45} color={primaryColor} />
      <pointLight position={[-4, -4, 3]} intensity={38} color={accentColor} />
      <Sparkles count={60} scale={11} size={2.4} speed={0.45 * speed} color={accentColor} />

      <Float speed={1.8 * speed} rotationIntensity={0.6} floatIntensity={1.1}>
        <mesh ref={blobRef} position={[2.1, 0.2, -1]}>
          <icosahedronGeometry args={[1.35, 4]} />
          <MeshDistortMaterial
            color={primaryColor}
            emissive={accentColor}
            emissiveIntensity={0.35}
            roughness={0.15}
            metalness={0.7}
            distort={0.42}
            speed={2.2 * speed}
          />
        </mesh>
      </Float>

      <Float speed={1.2 * speed} floatIntensity={0.9}>
        <mesh ref={torusRef} position={[-2.6, -0.8, -2]}>
          <torusGeometry args={[0.95, 0.24, 32, 100]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={primaryColor}
            emissiveIntensity={0.4}
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>
      </Float>
    </group>
  );
};
