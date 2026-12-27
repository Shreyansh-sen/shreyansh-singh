// 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT)
const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float f=0.0, a=0.5; for(int i=0;i<5;i++){ f+=a*snoise(p); p*=2.03; a*=0.5; } return f; }
`;

export const sunShader = {
  vertex: /* glsl */ `
    varying vec3 vPos; varying vec3 vNormal; varying vec3 vView;
    void main(){
      vPos = position;
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    uniform float uTime;
    varying vec3 vPos; varying vec3 vNormal; varying vec3 vView;
    ${noise}
    void main(){
      vec3 p = normalize(vPos) * 2.2;
      float n = fbm(p + vec3(0.0, uTime*0.04, uTime*0.02));
      float cells = snoise(p*6.0 + uTime*0.15) * 0.5 + 0.5;
      float t = clamp(n*0.9 + 0.55 + cells*0.18, 0.0, 1.0);
      vec3 deep = vec3(0.95, 0.28, 0.03), mid = vec3(1.0, 0.58, 0.12), hot = vec3(1.0, 0.92, 0.65);
      vec3 col = mix(deep, mid, smoothstep(0.15, 0.6, t));
      col = mix(col, hot, smoothstep(0.62, 0.95, t));
      float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
      col += vec3(1.0, 0.6, 0.25) * rim * 0.9;
      gl_FragColor = vec4(col * 1.25, 1.0);
    }`,
};

export const atmosphereShader = {
  vertex: /* glsl */ `
    varying vec3 vNormal; varying vec3 vView;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    uniform vec3 uColor; uniform float uPower; uniform float uOpacity;
    varying vec3 vNormal; varying vec3 vView;
    void main(){
      float i = pow(clamp(1.0 - abs(dot(vNormal, vView)), 0.0, 1.0), uPower);
      gl_FragColor = vec4(uColor * i, i * uOpacity);
    }`,
};

export const starShader = {
  vertex: /* glsl */ `
    attribute float aSize; attribute float aPhase; attribute vec3 aColor;
    uniform float uTime; uniform float uPixelRatio;
    varying float vAlpha; varying vec3 vColor; varying float vBig;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPixelRatio;
      vAlpha = 0.75 + 0.25 * sin(uTime * (0.5 + aPhase * 1.5) + aPhase * 40.0);
      vColor = aColor;
      vBig = step(4.0, aSize);
    }`,
  fragment: /* glsl */ `
    varying float vAlpha; varying vec3 vColor; varying float vBig;
    void main(){
      vec2 p = gl_PointCoord - 0.5;
      float d = length(p);
      float core = smoothstep(0.5, 0.0, d);
      core = pow(core, 1.6);
      // bright stars get a soft four-point diffraction sparkle
      float spike = vBig * (smoothstep(0.06, 0.0, abs(p.x)) + smoothstep(0.06, 0.0, abs(p.y))) * smoothstep(0.5, 0.05, d) * 0.6;
      float a = clamp(core + spike, 0.0, 1.0) * vAlpha;
      if (a < 0.01) discard;
      gl_FragColor = vec4(vColor * (1.0 + core), a);
    }`,
};

export const nebulaShader = {
  vertex: /* glsl */ `
    varying vec3 vDir;
    void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragment: /* glsl */ `
    uniform vec3 uTint; uniform float uTime;
    varying vec3 vDir;
    ${noise}
    void main(){
      vec3 d = normalize(vDir);

      // Milky Way: a glowing band across the sky, broken up by dark dust lanes
      vec3 bandN = normalize(vec3(0.8, 0.53, -0.29)); // perpendicular to the opening camera view, so the band crosses it diagonally
      float h = dot(d, bandN);
      float band = exp(-h * h / 0.035);
      float dust = smoothstep(-0.1, 0.55, fbm(d * 6.0 + vec3(2.0)));
      float grain = fbm(d * 14.0) * 0.5 + 0.5;
      vec3 milky = mix(vec3(0.55, 0.5, 0.75), vec3(1.0, 0.85, 0.7), grain) * band * (1.0 - dust * 0.75) * (0.35 + grain * 0.5);
      vec3 coreDir = normalize(vec3(0.15, -0.48, -0.86) - bandN * dot(vec3(0.15, -0.48, -0.86), bandN));
      float core = exp(-h * h / 0.01) * pow(max(dot(d, coreDir), 0.0), 3.0);
      milky += vec3(1.0, 0.78, 0.55) * core * 0.8 * (1.0 - dust * 0.6);

      // coloured gas clouds
      float n1 = fbm(d * 1.6 + vec3(uTime * 0.004));
      float n2 = fbm(d * 3.1 + vec3(5.2, 1.3, uTime * 0.003));
      float n3 = fbm(d * 2.3 + vec3(-3.0, 4.0, 1.0));
      float neb = smoothstep(0.05, 0.9, n1 * 0.8 + 0.3) * smoothstep(-0.2, 0.8, n2);
      vec3 purple = vec3(0.42, 0.18, 0.72), blue = vec3(0.1, 0.3, 0.7), pink = vec3(0.85, 0.25, 0.5), teal = vec3(0.1, 0.55, 0.6);
      vec3 col = mix(blue, purple, smoothstep(-0.3, 0.5, n2));
      col = mix(col, pink, smoothstep(0.25, 0.75, n3) * 0.7);
      col = mix(col, teal, smoothstep(0.3, 0.8, -n3) * 0.6);
            vec3 clouds = col * neb * 0.5;

      gl_FragColor = vec4(clouds + milky * 0.5, 1.0);
    }`,
};
