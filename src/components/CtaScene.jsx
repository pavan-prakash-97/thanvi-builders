import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function Monolith() {
  const group = useRef();
  const { size } = useThree();
  const mobile = size.width < 760;
  const slabs = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        y: i * 0.19 - 1.9,
        width: 3.05 + (i % 6 === 1 ? 0.42 : 0) - i * 0.018,
        depth: 1.9 + (i % 4 === 2 ? 0.22 : 0),
        x: (i % 5 === 2 ? 1 : 0) * 0.08 + Math.sin(i * 0.7) * 0.035,
        rotation: i % 7 === 3 ? 0.055 : 0,
      })),
    [],
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      -0.52 + px * 0.14,
      2.2,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -0.08 - py * 0.045,
      2.2,
      delta,
    );
    group.current.position.y = Math.sin(t * 0.28) * 0.07 - 0.2;
    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      mobile ? 0 : 2.2 + px * 0.16,
      2,
      delta,
    );
  });

  return (
    <group ref={group} position={[mobile ? 0 : 2.2, -0.2, 0]} rotation={[-0.08, -0.52, 0]}>
      {slabs.map((slab, index) => (
        <group key={index}>
          <mesh position={[slab.x, slab.y, 0]} rotation={[0, slab.rotation, 0]} castShadow receiveShadow>
            <boxGeometry args={[slab.width, 0.085, slab.depth]} />
            <meshStandardMaterial
              color={index % 6 === 2 ? '#b8b6ae' : index % 4 === 0 ? '#85847d' : '#999790'}
              roughness={0.84}
              metalness={0.03}
            />
          </mesh>
          <mesh position={[slab.x, slab.y + 0.09, 0]} rotation={[0, slab.rotation, 0]}>
            <boxGeometry args={[slab.width * 0.88, 0.13, slab.depth * 0.84]} />
            <meshStandardMaterial
              color="#202625"
              roughness={0.2}
              metalness={0.62}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.2, 1.02]} castShadow>
        <boxGeometry args={[0.025, 4.2, 0.025]} />
        <meshStandardMaterial color="#a88c68" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, -2.05, 0]}>
        <boxGeometry args={[4.6, 0.08, 3.2]} />
        <meshStandardMaterial color="#6a6963" roughness={0.9} />
      </mesh>
      <mesh position={[0, -2.3, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.6, 0.012, 8, 120]} />
        <meshStandardMaterial color="#a88c68" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Scene() {
  return (
    <>
      <fog attach="fog" args={['#1c1d1c', 8, 20]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 8, 6]} intensity={2.5} color="#eee8dc" castShadow />
      <directionalLight position={[-5, 2, -4]} intensity={0.8} color="#9fb2b8" />
      <pointLight position={[4, -2, 3]} intensity={4} color="#a88c68" distance={10} />
      <Monolith />
      <Sparkles
        count={55}
        scale={[10, 8, 8]}
        position={[1.5, 0, 0]}
        size={1.2}
        speed={0.16}
        opacity={0.24}
        color="#d6d5d0"
      />
    </>
  );
}

export default function CtaScene() {
  return (
    <Canvas
      className="cta__scene"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.3, 8.2], fov: 38 }}
      aria-hidden="true"
    >
      <Scene />
    </Canvas>
  );
}
