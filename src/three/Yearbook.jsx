import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { coverInsideTexture, coverTexture, edgeTexture, pageTexture } from './textures';

const W = 3;
const H = 4;
const T = 0.42;
const PAGES = 5;
const SEGS = 30;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const range = (p, a, b) => clamp01((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** One paper page that bends while it flips, hinged at its left edge. */
function Page({ index, progressRef, z }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W - 0.1, H - 0.14, SEGS, 1);
    g.translate((W - 0.1) / 2, 0, 0);
    return g;
  }, []);
  const front = useMemo(() => pageTexture(index, false), [index]);
  const back = useMemo(() => pageTexture(index, true), [index]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);

  useFrame(() => {
    const p = progressRef.current;
    // each page flips in its own slice of the scroll
    const start = 0.34 + index * 0.085;
    const t = ease(range(p, start, start + 0.16));
    const theta = t * Math.PI * (0.985 - index * 0.005);
    const bend = Math.sin(t * Math.PI) * 0.9;
    const pos = geo.attributes.position;
    const len = W - 0.1;
    const dx = len / SEGS;
    // integrate along the page so it curls like paper
    const xs = new Float32Array(SEGS + 1);
    const zs = new Float32Array(SEGS + 1);
    for (let i = 1; i <= SEGS; i++) {
      const s = (i - 0.5) / SEGS;
      const a = theta - bend * Math.pow(s, 1.4);
      xs[i] = xs[i - 1] + Math.cos(a) * dx;
      zs[i] = zs[i - 1] + Math.sin(a) * dx;
    }
    for (let v = 0; v < pos.count; v++) {
      const col = Math.round((base[v * 3] / len) * SEGS);
      pos.setX(v, xs[col]);
      pos.setZ(v, zs[col]);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group position={[-W / 2 + 0.04, 0, z]}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial map={front} roughness={0.92} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geo}>
        <meshStandardMaterial map={back} roughness={0.92} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

function Book({ progressRef }) {
  const root = useRef();
  const cover = useRef();
  const { pointer, camera, size } = useThree();
  const mobile = size.width < 760;
  const tex = useMemo(
    () => ({ cover: coverTexture(), inside: coverInsideTexture(), edge: edgeTexture(), block: pageTexture(9, false) }),
    []
  );

  const blockMats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ map: tex.edge, roughness: 1, color: '#f6f5f0' });
    const top = new THREE.MeshStandardMaterial({ map: tex.block, roughness: 0.95 });
    const plain = new THREE.MeshStandardMaterial({ color: '#f2f1ec', roughness: 1 });
    return [side, plain, side, side, top, plain];
  }, [tex]);

  const coverMats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: '#f4f3ee', roughness: 0.6 });
    const front = new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.45, metalness: 0 });
    const inside = new THREE.MeshStandardMaterial({ map: tex.inside, roughness: 0.9 });
    return [edge, edge, edge, edge, front, inside];
  }, [tex]);

  const intro = useRef(0);
  useEffect(() => {
    intro.current = 0;
  }, []);

  useFrame((state, dt) => {
    const p = progressRef.current;
    intro.current = Math.min(1, intro.current + dt * 0.55);
    const i = 1 - Math.pow(1 - intro.current, 4);

    const open = ease(range(p, 0.08, 0.4));
    cover.current.rotation.y = THREE.MathUtils.lerp(cover.current.rotation.y, -open * Math.PI * 0.985, 0.18);

    // book turns from a three-quarter view to face you as it opens
    const face = ease(range(p, 0.02, 0.36));
    const targetRotY = THREE.MathUtils.lerp(-0.55, 0, face) + pointer.x * 0.18 * (1 - face * 0.6);
    const targetRotX = THREE.MathUtils.lerp(0.32, 0.06, face) - pointer.y * 0.12;
    const targetX = THREE.MathUtils.lerp(mobile ? 0.75 : 1.9, open * W * 0.5 * (mobile ? 0.55 : 1), face);
    const targetY = THREE.MathUtils.lerp(mobile ? -3.3 : -0.1, 0, face) + (1 - i) * 6;
    root.current.rotation.y = THREE.MathUtils.lerp(root.current.rotation.y, targetRotY + (1 - i) * 1.6, 0.08);
    root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, targetRotX, 0.08);
    root.current.rotation.z = THREE.MathUtils.lerp(root.current.rotation.z, (1 - face) * -0.08 + (1 - i) * 0.4, 0.08);
    root.current.position.x = THREE.MathUtils.lerp(root.current.position.x, targetX, 0.08);
    root.current.position.y = THREE.MathUtils.lerp(root.current.position.y, targetY, 0.1);

    // final stretch: dive into the white page
    const dive = ease(range(p, 0.8, 1));
    const camZ = THREE.MathUtils.lerp(mobile ? 14 : 11, 1.2, dive);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 0.12);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, dive * -W * 0.25, 0.12);
    camera.lookAt(camera.position.x, 0, 0);
  });

  return (
    <group ref={root} position={[1.9, 6, 0]} scale={mobile ? 0.55 : 1}>
      {/* back cover */}
      <mesh position={[0, 0, -T / 2 - 0.035]} castShadow receiveShadow>
        <boxGeometry args={[W, H, 0.07]} />
        <meshStandardMaterial color="#fbfbf8" roughness={0.5} />
      </mesh>
      {/* spine */}
      <mesh position={[-W / 2 - 0.02, 0, 0]}>
        <boxGeometry args={[0.07, H, T + 0.14]} />
        <meshStandardMaterial color="#f7f6f2" roughness={0.5} />
      </mesh>
      {/* page block */}
      <mesh position={[0.02, 0, -0.02]} material={blockMats} castShadow receiveShadow>
        <boxGeometry args={[W - 0.08, H - 0.14, T - 0.04]} />
      </mesh>
      {/* flipping pages */}
      {Array.from({ length: PAGES }, (_, k) => (
        <Page key={k} index={k} progressRef={progressRef} z={T / 2 - 0.02 + (PAGES - k) * 0.004} />
      ))}
      {/* front cover, hinged at the spine */}
      <group ref={cover} position={[-W / 2, 0, T / 2 + 0.035]}>
        <mesh position={[W / 2, 0, 0]} material={coverMats} castShadow>
          <boxGeometry args={[W, H, 0.07]} />
        </mesh>
      </group>
    </group>
  );
}

export default function Yearbook({ progressRef }) {
  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight position={[-4, 6, 8]} intensity={1.25} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <directionalLight position={[6, -2, 4]} intensity={0.35} />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 6]} scale={[10, 4, 1]} />
        <Lightformer intensity={0.8} position={[-6, 0, 2]} scale={[2, 10, 1]} />
      </Environment>
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5} floatingRange={[-0.08, 0.08]}>
        <Book progressRef={progressRef} />
      </Float>
      <ContactShadows position={[0, -3.1, 0]} opacity={0.22} scale={14} blur={2.8} far={5} color="#2a2a2a" />
    </>
  );
}
