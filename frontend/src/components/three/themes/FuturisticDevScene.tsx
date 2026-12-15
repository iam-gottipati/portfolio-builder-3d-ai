import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Grid, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  primaryColor: string;
  accentColor: string;
  speed: number;
  style: string;
}

export const FuturisticDevScene: React.FC<SceneProps> = ({ primaryColor, accentColor, speed, style }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const s = delta * speed;
    const t = state.clock.elapsedTime * speed;
    if (coreRef.current) {
      coreRef.current.rotation.y += s * 0.45;
      coreRef.current.rotation.x += s * 0.2;
      if (style === 'pulse') {
        const scale = 1 + Math.sin(t * 2) * 0.08;
        coreRef.current.scale.setScalar(scale);
      }
    }
    if (outerRef.current) {
      outerRef.current.rotation.y -= s * 0.25;
      outerRef.current.rotation.z += s * 0.15;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += s * 0.5;
    }
  });

  return (
    <group>
      <pointLight position={[4, 4, 4]} intensity={40} color={primaryColor} />
      <pointLight position={[-4, -2, 3]} intensity={30} color={accentColor} />
      <Sparkles count={80} scale={12} size={1.6} speed={0.4 * speed} color={accentColor} />

      <Float speed={1.5 * speed} floatIntensity={style === 'float' ? 1.4 : 0.7}>
        <group position={[2.2, 0.2, -1]}>
          <mesh ref={coreRef}>
            <octahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial
              color={primaryColor}
              emissive={primaryColor}
              emissiveIntensity={0.65}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={outerRef}>
            <icosahedronGeometry args={[1.65, 1]} />
            <meshStandardMaterial color={accentColor} wireframe emissive={accentColor} emissiveIntensity={0.5} />
          </mesh>
          <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.3, 0]}>
            <torusGeometry args={[2.2, 0.025, 16, 100]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
          </mesh>
        </group>
      </Float>

      <Grid
        position={[0, -2.3, 0]}
        args={[24, 24]}
        cellSize={0.6}
        cellThickness={0.6}
        cellColor={primaryColor}
        sectionSize={3}
        sectionThickness={1.2}
        sectionColor={accentColor}
        fadeDistance={18}
        infiniteGrid
      />
    </group>
  );
};
