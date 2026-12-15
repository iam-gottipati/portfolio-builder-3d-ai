import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveGeometry() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const knotRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const { pointer } = state;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.45,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.25,
        0.05
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.18;
      ringRef.current.rotation.x += delta * 0.08;
    }
    if (knotRef.current) {
      knotRef.current.rotation.y += delta * 0.25;
      knotRef.current.rotation.x += delta * 0.12;
    }
  });

  const nodes = useMemo(
    () => [
      { pos: [-3.4, 1.5, -1.8] as [number, number, number], scale: 0.42, color: '#22d3ee' },
      { pos: [3.5, -1.2, -1.5] as [number, number, number], scale: 0.5, color: '#818cf8' },
      { pos: [-2.6, -1.7, -2.5] as [number, number, number], scale: 0.32, color: '#c084fc' },
      { pos: [2.7, 1.8, -2.4] as [number, number, number], scale: 0.36, color: '#38bdf8' },
    ],
    []
  );

  return (
    <group ref={groupRef}>
      <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.9}>
        <mesh ref={knotRef} position={[1.4, 0.1, -0.5]}>
          <torusKnotGeometry args={[1.05, 0.28, 160, 28]} />
          <MeshDistortMaterial
            color="#6366f1"
            emissive="#312e81"
            emissiveIntensity={0.6}
            roughness={0.18}
            metalness={0.85}
            distort={0.22}
            speed={2}
          />
        </mesh>
      </Float>

      <mesh ref={ringRef} position={[1.4, 0.1, -0.5]} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[2.1, 0.025, 16, 120]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.2} />
      </mesh>

      {nodes.map((node, idx) => (
        <Float key={idx} speed={1.5 + idx * 0.3} rotationIntensity={1.2} floatIntensity={1.2}>
          <mesh position={node.pos} scale={node.scale}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={0.45}
              wireframe={idx % 2 === 0}
              roughness={0.25}
              metalness={0.8}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export const LandingHeroCanvas: React.FC = () => {
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 6.2], fov: 50 }} dpr={[1, 1.8]}>
        <color attach="background" args={['#050816']} />
        <fog attach="fog" args={['#050816', 6, 18]} />
        <ambientLight intensity={0.45} />
        <pointLight position={[5, 4, 4]} intensity={42} color="#6366f1" />
        <pointLight position={[-5, -3, 3]} intensity={32} color="#22d3ee" />
        <pointLight position={[0, 5, -2]} intensity={25} color="#a855f7" />
        <Stars radius={50} depth={30} count={1800} factor={3} saturation={0.3} fade speed={0.8} />
        <Sparkles count={70} scale={10} size={1.8} speed={0.35} color="#38bdf8" />
        <InteractiveGeometry />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050816]/40 to-[#050816]" />
    </div>
  );
};
