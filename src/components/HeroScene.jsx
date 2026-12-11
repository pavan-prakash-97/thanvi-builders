import { Component, Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerspectiveCamera,
  Sparkles,
  useTexture,
} from '@react-three/drei';
import * as THREE from 'three';

const C = {
  concrete: '#9a9891',
  concreteLight: '#b9b7b0',
  concreteDark: '#686962',
  charcoal: '#2b2e2c',
  dark: '#1c1d1c',
  bronze: '#a88c68',
  glass: '#34423f',
};

function useConcreteTexture() {
  const source = useTexture('/images/concrete-texture.webp');
  return useMemo(() => {
    const texture = source.clone();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.2, 4.2);
    texture.needsUpdate = true;
    return texture;
  }, [source]);
}

function ConcreteMaterial({ color = C.concrete, roughness = 0.88, ...rest }) {
  const bump = useConcreteTexture();
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={0.025}
      bumpMap={bump}
      bumpScale={0.035}
      {...rest}
    />
  );
}

function GlassMaterial({ color = C.glass, opacity = 0.93 }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.16}
      metalness={0.58}
      clearcoat={1}
      clearcoatRoughness={0.1}
      transparent
      opacity={opacity}
      envMapIntensity={2.6}
      emissive="#0b1110"
      emissiveIntensity={0.28}
    />
  );
}

function BronzeMaterial({ roughness = 0.32, ...rest }) {
  return <meshStandardMaterial color={C.bronze} metalness={0.82} roughness={roughness} {...rest} />;
}

function Slabs() {
  return (
    <group>
      <mesh position={[0, 0.2, 0.35]} receiveShadow castShadow>
        <boxGeometry args={[8.4, 0.16, 6.1]} />
        <ConcreteMaterial color={C.concreteDark} roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.08, 0.35]} receiveShadow>
        <boxGeometry args={[8.9, 0.04, 6.55]} />
        <ConcreteMaterial color={C.concreteLight} roughness={0.92} />
      </mesh>
      <mesh position={[-2.55, 0.29, 2.4]} receiveShadow>
        <boxGeometry args={[2.8, 0.02, 1.5]} />
        <meshPhysicalMaterial
          color="#111817"
          roughness={0.06}
          metalness={0.35}
          clearcoat={1}
          envMapIntensity={2.2}
        />
      </mesh>
    </group>
  );
}

function WindowGrid() {
  const mullions = useMemo(
    () => Array.from({ length: 9 }, (_, i) => -0.94 + i * 0.235),
    [],
  );
  return (
    <group position={[0.4, 0, 0]}>
      {mullions.map((x, index) => (
        <mesh key={x} position={[x, 4.45, 1.245]} castShadow>
          <boxGeometry args={[0.018, 7.1, 0.05]} />
          <meshStandardMaterial
            color={index % 3 === 1 ? C.bronze : '#3c403e'}
            metalness={0.68}
            roughness={0.32}
          />
        </mesh>
      ))}
      {[1.55, 3.1, 4.65, 6.2, 7.75].map((y) => (
        <mesh key={y} position={[0.4, y, 1.248]}>
          <boxGeometry args={[3.02, 0.028, 0.06]} />
          <BronzeMaterial roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function MainTower() {
  const floors = useMemo(() => Array.from({ length: 18 }, (_, i) => i), []);
  return (
    <group position={[0.4, 0.5, 0]} rotation={[0, -0.05, 0]}>
      <mesh position={[0, 3.65, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[2.15, 7.2, 1.55]} />
        <ConcreteMaterial color={C.concreteDark} />
      </mesh>

      {floors.map((floor) => {
        const y = 0.82 + floor * 0.405;
        const wide = floor % 5 === 2;
        const width = wide ? 3.34 : 2.98;
        return (
          <group key={floor}>
            <mesh position={[0, y, 0]} castShadow receiveShadow>
              <boxGeometry args={[width, 0.105, wide ? 2.62 : 2.4]} />
              <ConcreteMaterial color={floor % 2 === 0 ? C.concrete : '#939189'} />
            </mesh>
            <mesh position={[0, y + 0.18, 0.02]} castShadow>
              <boxGeometry args={[2.7, 0.28, 2.13]} />
              <GlassMaterial color={floor > 13 ? '#42514e' : C.glass} opacity={0.91} />
            </mesh>
            {[3, 7, 11, 15].includes(floor) && (
              <mesh position={[0, y + 0.17, 1.02]}>
                <boxGeometry args={[2.25, 0.13, 0.02]} />
                <meshStandardMaterial
                  color="#bfa078"
                  emissive="#d3a66c"
                  emissiveIntensity={0.9}
                  roughness={0.5}
                />
              </mesh>
            )}
            {wide && (
              <mesh position={[0, y - 0.055, 1.34]}>
                <boxGeometry args={[3.38, 0.025, 0.05]} />
                <BronzeMaterial />
              </mesh>
            )}
            {floor % 6 === 1 && (
              <group position={[1.83, y + 0.06, 0.1]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.66, 0.1, 2.0]} />
                  <ConcreteMaterial color={C.concreteLight} />
                </mesh>
                <mesh position={[0.3, 0.28, 0]}>
                  <boxGeometry args={[0.025, 0.5, 1.9]} />
                  <GlassMaterial color="#4c5552" opacity={0.38} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      <mesh position={[0, 8.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.55, 0.18, 2.82]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[0.2, 8.75, 0.15]} castShadow>
        <boxGeometry args={[1.8, 0.75, 1.35]} />
        <GlassMaterial color="#303a39" opacity={0.86} />
      </mesh>
      <mesh position={[0.2, 9.15, 0.15]} castShadow>
        <boxGeometry args={[2.2, 0.1, 1.7]} />
        <ConcreteMaterial color={C.concrete} />
      </mesh>
      <mesh position={[-1.48, 4.55, 1.23]} rotation={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.13, 7.3, 0.16]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[1.78, 4.55, 1.23]} rotation={[0, -0.03, 0]} castShadow>
        <boxGeometry args={[0.13, 7.3, 0.16]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[1.52, 4.52, 0]} castShadow>
        <boxGeometry args={[0.08, 7.12, 2.16]} />
        <GlassMaterial color="#3a4745" opacity={0.9} />
      </mesh>
      {[-0.82, -0.4, 0.02, 0.44, 0.86].map((z) => (
        <mesh key={`side-${z}`} position={[1.57, 4.52, z]}>
          <boxGeometry args={[0.025, 7.16, 0.035]} />
          <BronzeMaterial roughness={0.42} />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 1.16]}>
        <boxGeometry args={[2.45, 0.055, 0.045]} />
        <meshStandardMaterial
          color="#c8a77c"
          emissive="#d6ab70"
          emissiveIntensity={1.15}
          roughness={0.45}
        />
      </mesh>
      <WindowGrid />
    </group>
  );
}

function WestTower() {
  const floors = useMemo(() => Array.from({ length: 8 }, (_, i) => i), []);
  return (
    <group position={[-2.66, 0.4, 0.5]} rotation={[0, 0.08, 0]}>
      {floors.map((floor) => {
        const y = 0.65 + floor * 0.4;
        return (
          <group key={floor}>
            <mesh position={[0, y, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.82, 0.1, 2.0]} />
              <ConcreteMaterial color={floor % 3 === 1 ? C.concreteLight : C.concrete} />
            </mesh>
            <mesh position={[0, y + 0.17, 0.05]} castShadow>
              <boxGeometry args={[1.58, 0.25, 1.78]} />
              <GlassMaterial color="#293130" opacity={0.93} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 4.02, 0]} castShadow>
        <boxGeometry args={[2.15, 0.14, 2.3]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[-0.94, 2.05, 1.04]} castShadow>
        <boxGeometry args={[0.11, 3.6, 0.13]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[0.94, 2.05, 1.04]} castShadow>
        <boxGeometry args={[0.11, 3.6, 0.13]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[0, 2.0, 0.82]} castShadow>
        <boxGeometry args={[2.6, 1.2, 0.78]} />
        <ConcreteMaterial color={C.charcoal} roughness={0.92} />
      </mesh>
      <mesh position={[0.67, 2.0, 1.23]}>
        <boxGeometry args={[0.55, 1.2, 0.04]} />
        <BronzeMaterial roughness={0.38} />
      </mesh>
    </group>
  );
}

function Pavilion() {
  return (
    <group position={[3.35, 0.38, 1.45]} rotation={[0, -0.08, 0]}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 1.15, 2.25]} />
        <GlassMaterial color="#29302f" opacity={0.9} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <boxGeometry args={[2.96, 0.16, 2.74]} />
        <ConcreteMaterial color={C.concreteLight} />
      </mesh>
      <mesh position={[0, 1.41, 0]} castShadow>
        <boxGeometry args={[2.4, 0.36, 2.2]} />
        <ConcreteMaterial color={C.concrete} />
      </mesh>
      {[-0.72, -0.24, 0.24, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.62, 1.14]}>
          <boxGeometry args={[0.025, 1.14, 0.045]} />
          <BronzeMaterial roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[1.54, 0.55, 0.3]} castShadow>
        <boxGeometry args={[0.1, 1.1, 1.65]} />
        <ConcreteMaterial color={C.charcoal} />
      </mesh>
      <mesh position={[0, 0.05, 1.5]} receiveShadow>
        <boxGeometry args={[3.2, 0.1, 1.0]} />
        <ConcreteMaterial color={C.concreteDark} />
      </mesh>
    </group>
  );
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.07, 1.4, 7]} />
        <meshStandardMaterial color="#34342f" roughness={0.95} />
      </mesh>
      <mesh position={[0.06, 1.55, 0]} castShadow>
        <icosahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial color="#4b4e45" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[-0.25, 1.82, 0.1]} castShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#56584d" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function Architecture() {
  const group = useRef();
  const { size } = useThree();
  const mobile = size.width < 760;

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const scroll =
      typeof window === 'undefined'
        ? 0
        : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    const intro = Math.min(t / 2.8, 1);
    const ease = 1 - Math.pow(1 - intro, 4);
    const px = state.pointer.x;
    const py = state.pointer.y;
    const targetRotY = -0.4 + px * 0.1 + scroll * 0.26;
    const targetRotX = -0.015 - py * 0.018;
    const targetX = mobile ? 0.25 : 1.65;
    const targetY = -0.35 + (1 - ease) * -1.2 - scroll * 0.8;

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetRotY,
      3.3,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      targetRotX,
      3,
      delta,
    );
    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetX + px * 0.08,
      2.4,
      delta,
    );
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY,
      2.2,
      delta,
    );
    group.current.position.z = THREE.MathUtils.damp(
      group.current.position.z,
      mobile ? -1.5 : -0.25,
      2.2,
      delta,
    );
  });

  return (
    <group ref={group} position={[1.65, -1.5, 0]}>
      <Slabs />
      <MainTower />
      <WestTower />
      <Pavilion />
      <Tree position={[-3.65, 0.22, 2.45]} scale={1.08} />
      <Tree position={[-3.2, 0.2, 2.85]} scale={0.72} />
      <Tree position={[4.4, 0.2, 2.55]} scale={0.82} />
    </group>
  );
}

function CameraRig() {
  const { size } = useThree();
  const look = useRef(new THREE.Vector3(1.2, 3.5, 0));
  const mobile = size.width < 760;

  useFrame((state, delta) => {
    const scroll =
      typeof window === 'undefined'
        ? 0
        : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    const px = state.pointer.x;
    const py = state.pointer.y;
    const targetX = mobile ? 0 : 8.6 + px * 0.35;
    const targetY = mobile ? 7.7 : 5.7 + py * 0.18 - scroll * 1.2;
    const targetZ = mobile ? 17.3 : 11.7 + scroll * 2.2;
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      targetX,
      2,
      delta,
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetY,
      2,
      delta,
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      targetZ,
      2,
      delta,
    );
    look.current.x = mobile ? 0.2 : 1.15;
    look.current.y = mobile ? 3.65 : 3.9;
    look.current.z = 0;
    state.camera.lookAt(look.current);
  });

  return null;
}

function Scene() {
  return (
    <>
      <color attach="background" args={[C.dark]} />
      <fog attach="fog" args={[C.dark, 15, 31]} />
      <PerspectiveCamera makeDefault fov={34} position={[8.6, 5.7, 11.7]} near={0.1} far={70} />
      <CameraRig />
      <ambientLight intensity={0.45} color="#e3e1da" />
      <hemisphereLight args={['#d8d8d2', '#242623', 0.55]} />
      <directionalLight
        position={[7, 13, 8]}
        intensity={2.7}
        color="#f0ebe0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={15}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[-8, 6, -5]} intensity={0.7} color="#a9bdc4" />
      <spotLight
        position={[2.5, 10, 4.5]}
        angle={0.42}
        penumbra={0.9}
        intensity={110}
        distance={24}
        color="#d5b38a"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 2.4, 4]} intensity={4.5} color="#a88c68" distance={12} />

      <Architecture />

      <ContactShadows
        position={[0.8, 0.22, 0.4]}
        opacity={0.65}
        scale={15}
        blur={2.8}
        far={7}
        resolution={512}
        color="#0b0c0b"
      />
      <Sparkles
        count={95}
        scale={[13, 9, 11]}
        position={[1, 4.6, 0]}
        size={1.4}
        speed={0.22}
        opacity={0.3}
        color="#d6d5d0"
        noise={0.5}
      />

      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={4}
            color="#f2eee4"
            position={[0, 7, -9]}
            scale={[12, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#9eb0b7"
            position={[-9, 3, -2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[10, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.8}
            color="#a88c68"
            position={[8, 2, 2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 4, 1]}
          />
        </group>
      </Environment>
    </>
  );
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('3D scene unavailable, using architectural fallback.', error);
  }

  render() {
    if (this.state.failed) {
      return <div className="hero-scene__fallback" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

export default function HeroScene() {
  return (
    <SceneBoundary>
      <Canvas
        className="hero-scene"
        dpr={[1, 1.65]}
        shadows
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: 34, position: [8.6, 5.7, 11.7] }}
        aria-hidden="true"
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
