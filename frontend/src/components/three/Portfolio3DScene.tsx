import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PortfolioCustomization, ThemeId } from '../../types';
import { FuturisticDevScene } from './themes/FuturisticDevScene';
import { CreativeProScene } from './themes/CreativeProScene';
import { MinimalProScene } from './themes/MinimalProScene';
import { SpaceExplorerScene } from './themes/SpaceExplorerScene';

interface Props {
  theme: ThemeId;
  customization: PortfolioCustomization;
  contained?: boolean;
}

const MouseParallaxWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointer.x * 0.2, 0.04);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -pointer.y * 0.12, 0.04);
    }
  });
  return <group ref={groupRef}>{children}</group>;
};

export const Portfolio3DScene: React.FC<Props> = ({ theme, customization, contained = false }) => {
  const posClass = contained ? 'absolute inset-0 z-0' : 'fixed inset-0 -z-10';
  const bgStyleClass =
    customization.background_style === 'gradient'
      ? 'bg-gradient-to-br from-[#190933] via-[#090d24] to-[#050816]'
      : customization.background_style === 'nebula'
      ? 'bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(34,211,238,0.16),transparent_50%)]'
      : customization.background_style === 'grid'
      ? 'bg-[linear-gradient(to_right,rgba(99,102,241,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.06)_1px,transparent_1px)] bg-[size:44px_44px]'
      : '';

  if (!customization.animation_3d_enabled) {
    return (
      <div
        className={`pointer-events-none ${posClass} ${bgStyleClass}`}
        style={{ backgroundColor: customization.background_color }}
      />
    );
  }

  return (
    <div
      className={`pointer-events-none ${posClass} ${bgStyleClass}`}
      style={{ backgroundColor: customization.background_color }}
    >
      <Canvas camera={{ position: [0, 0, 6.2], fov: 50 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.4} />
        <MouseParallaxWrapper>
          {theme === 'futuristic_developer' && (
            <FuturisticDevScene
              primaryColor={customization.primary_color}
              accentColor={customization.accent_color}
              speed={customization.animation_3d_speed}
              style={customization.animation_3d_style}
            />
          )}
          {theme === 'creative_professional' && (
            <CreativeProScene
              primaryColor={customization.primary_color}
              accentColor={customization.accent_color}
              speed={customization.animation_3d_speed}
              style={customization.animation_3d_style}
            />
          )}
          {theme === 'minimal_professional' && (
            <MinimalProScene
              primaryColor={customization.primary_color}
              accentColor={customization.accent_color}
              speed={customization.animation_3d_speed}
              style={customization.animation_3d_style}
            />
          )}
          {theme === 'space_explorer' && (
            <SpaceExplorerScene
              primaryColor={customization.primary_color}
              accentColor={customization.accent_color}
              speed={customization.animation_3d_speed}
              style={customization.animation_3d_style}
            />
          )}
        </MouseParallaxWrapper>
      </Canvas>
    </div>
  );
};
