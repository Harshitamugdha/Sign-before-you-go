import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import useInViewport from './useInViewport';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPress;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    // soft fabric folds
    float folds = sin(p.x * 0.9 + uTime * 0.35) * 0.18
                + sin(p.y * 1.7 - uTime * 0.25 + p.x * 0.4) * 0.12
                + sin((p.x + p.y) * 3.1 + uTime * 0.6) * 0.035;
    // a ripple that follows the cursor, like running a hand over a shirt
    float d = distance(p.xy, uMouse);
    float ripple = sin(d * 6.0 - uTime * 4.0) * exp(-d * 0.9) * 0.22 * (0.4 + uPress);
    float bump = exp(-d * d * 0.5) * 0.35;
    p.z += folds + ripple + bump;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vPos;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 light = normalize(vec3(-0.4, 0.7, 1.0));
    float diff = clamp(dot(n, light), 0.0, 1.0);
    // cotton weave
    float weave = (sin(vUv.x * 1400.0) * sin(vUv.y * 900.0)) * 0.012;
    float shade = mix(0.9, 1.0, pow(diff, 0.7)) + weave;
    vec3 col = vec3(shade) * vec3(0.992, 0.992, 0.984);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Fabric() {
  const mat = useRef();
  const { viewport } = useThree();
  const target = useRef(new THREE.Vector2(0, 0));
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) }, uPress: { value: 0 } }),
    []
  );

  useFrame((state, dt) => {
    const u = mat.current.uniforms;
    u.uTime.value += dt;
    target.current.set((state.pointer.x * viewport.width) / 2, (state.pointer.y * viewport.height) / 2);
    u.uMouse.value.lerp(target.current, 0.06);
    const speed = state.pointer.length();
    u.uPress.value += (Math.min(speed, 1) - u.uPress.value) * 0.03;
  });

  return (
    <mesh rotation={[-0.08, 0, 0]}>
      <planeGeometry args={[viewport.width * 1.3, viewport.height * 1.3, 180, 120]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

export default function ShirtWall() {
  const ref = useRef(null);
  const visible = useInViewport(ref);
  return (
    <div className="shirt-wall" ref={ref} aria-hidden="true">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
      >
        <color attach="background" args={['#fdfdfb']} />
        <Fabric />
      </Canvas>
    </div>
  );
}
