import{j as e,C as c,u as d,V as n,d as f}from"./three-CgX89MHk.js";import{a}from"./anim-BgUBONIb.js";import{u as p}from"./index-Dbsynxqu.js";const m=`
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
`,h=`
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
`;function x(){const r=a.useRef(),{viewport:o}=d(),t=a.useRef(new n(0,0)),u=a.useMemo(()=>({uTime:{value:0},uMouse:{value:new n(0,0)},uPress:{value:0}}),[]);return f((i,l)=>{const s=r.current.uniforms;s.uTime.value+=l,t.current.set(i.pointer.x*o.width/2,i.pointer.y*o.height/2),s.uMouse.value.lerp(t.current,.06);const v=i.pointer.length();s.uPress.value+=(Math.min(v,1)-s.uPress.value)*.03}),e.jsxs("mesh",{rotation:[-.08,0,0],children:[e.jsx("planeGeometry",{args:[o.width*1.3,o.height*1.3,180,120]}),e.jsx("shaderMaterial",{ref:r,vertexShader:m,fragmentShader:h,uniforms:u})]})}function P(){const r=a.useRef(null),o=p(r);return e.jsx("div",{className:"shirt-wall",ref:r,"aria-hidden":"true",children:e.jsxs(c,{frameloop:o?"always":"never",dpr:[1,1.5],camera:{position:[0,0,6],fov:45},gl:{antialias:!0,alpha:!1},eventSource:typeof document<"u"?document.body:void 0,eventPrefix:"client",children:[e.jsx("color",{attach:"background",args:["#fdfdfb"]}),e.jsx(x,{})]})})}export{P as default};
