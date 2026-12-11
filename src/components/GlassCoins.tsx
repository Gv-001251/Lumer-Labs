// @ts-nocheck
'use client';

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import * as THREE from 'three';

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export interface GlassCoinsProps {
  colors?: [string, string];
  backgroundColor?: string;
  pattern?: 'stream' | 'ring' | 'helix' | 'wave' | 'grid' | 'vortex' | 'float' | string;
  count?: number;
  size?: number;
  thickness?: number;
  bevel?: number;
  spacing?: number;
  speed?: number;
  turn?: number;
  spin?: number;
  twist?: number;
  rock?: number;
  ripple?: number;
  drift?: number;
  sway?: number;
  depth?: number;
  tilt?: number;
  angle?: number;
  pitch?: number;
  yaw?: number;
  centerX?: number;
  centerY?: number;
  ior?: number;
  dispersion?: number;
  density?: number;
  frost?: number;
  glow?: number;
  intensity?: number;
  lightAngle?: number;
  interactive?: boolean;
  flick?: number;
  pulse?: number;
  parallax?: number;
  paused?: boolean;
  quality?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface GlassCoinsRef {
  pulse: (intensity?: number, duration?: number) => void;
}

let h=["#5227FF","#FF9FFC"],v=2*Math.PI,p=Math.PI/180,d=1/Math.tan(30*p/2),m=`
in vec3 aTrue;
in vec3 aSmooth;
in vec3 aOffset;
in vec4 aQuat;
in float aScale;

uniform mat4 uViewProjection;
uniform vec3 uCamera;

out vec3 vLocal;
out vec3 vTrue;
out vec3 vSmooth;
flat out vec3 vEye;
flat out mat3 vToEnv;

vec3 turn(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

void main() {
  float size = max(aScale, 1e-4);
  vec3 world = aOffset + turn(aQuat, position * size);
  vLocal = position;
  vTrue = aTrue;
  vSmooth = aSmooth;
  vEye = turn(vec4(-aQuat.xyz, aQuat.w), uCamera - aOffset) / size;
  vToEnv = mat3(turn(aQuat, vec3(1.0, 0.0, 0.0)), turn(aQuat, vec3(0.0, 1.0, 0.0)), turn(aQuat, vec3(0.0, 0.0, 1.0)));
  gl_Position = uViewProjection * vec4(world, 1.0);
}
`,f=`
precision highp float;
precision highp int;

uniform sampler2D uEnv;
uniform sampler2D uSoft;
uniform float uEnvSize;
uniform float uSoftSize;
uniform float uFrost;
uniform vec3 uShape;
uniform float uIor;
uniform float uSpread;
uniform vec3 uSigma;
uniform vec3 uBackdrop;
uniform vec3 uAmbient;
uniform float uPeak;
uniform float uDome;

in vec3 vLocal;
in vec3 vTrue;
in vec3 vSmooth;
flat in vec3 vEye;
flat in mat3 vToEnv;

out vec4 fragColor;

const float RADIUS = 0.5;
const float FAR = 1e9;

vec2 spot(vec3 d) {
  vec3 n = vToEnv * d;
  n.z = -n.z;
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  vec2 e = n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
  return e * 0.5 + 0.5;
}

vec3 crisp(vec3 d) {
  return textureLod(uEnv, spot(d) * ((uEnvSize - 1.0) / uEnvSize) + 0.5 / uEnvSize, 0.0).rgb;
}

vec3 hazy(vec3 d) {
  return textureLod(uSoft, spot(d) * ((uSoftSize - 1.0) / uSoftSize) + 0.5 / uSoftSize, 0.0).rgb;
}

float leave(float a, float b, float c) {
  float root = sqrt(max(b * b - a * c, 0.0));
  if (b < 0.0) return a > 1e-7 ? (root - b) / a : FAR;
  float q = -(b + root);
  return q < -1e-9 ? max(c / q, 0.0) : FAR;
}

float fresnelIn(float cosi, float n) {
  float cost = sqrt(1.0 - (1.0 - cosi * cosi) / (n * n));
  float rs = (cosi - n * cost) / (cosi + n * cost);
  float rp = (n * cosi - cost) / (n * cosi + cost);
  return 0.5 * (rs * rs + rp * rp);
}

float fresnelOut(float cosi, float n) {
  float s2 = n * n * (1.0 - cosi * cosi);
  if (s2 >= 1.0) return 1.0;
  float cost = sqrt(1.0 - s2);
  float rs = (n * cosi - cost) / (n * cosi + cost);
  float rp = (cosi - n * cost) / (cosi + n * cost);
  return 0.5 * (rs * rs + rp * rp);
}

void main() {
  float h = uShape.x;
  float slope = uShape.y / uShape.z;
  float K = RADIUS - uShape.y + slope * h;
  vec3 D = normalize(vLocal - vEye);
  vec3 N = normalize(vTrue);
  vec3 S = normalize(vSmooth + vec3(vLocal.x, 0.0, vLocal.z) * (2.0 * uDome * step(0.999, abs(N.y))));
  float haze = abs(N.y) < 0.3 ? uFrost : 0.0;
  float gloss = fresnelIn(clamp(-dot(D, S), 0.0, 1.0), uIor);
  vec3 mirror = reflect(D, S);
  vec3 light = crisp(mirror);
  if (haze > 0.0) light = mix(light, hazy(mirror), haze);
  light *= gloss;
  vec3 weight = vec3(gloss);
  float cosN = clamp(-dot(D, N), 0.001, 1.0);
  vec3 d = refract(D, N, 1.0 / uIor);
  vec3 o = vLocal - N * 2e-4;
  vec3 power = vec3(1.0 - fresnelIn(cosN, uIor));
  vec3 through = vec3(0.0);
  for (int k = 0; k < 6; k++) {
    float ty = d.y > 1e-6 ? (h - o.y) / d.y : (d.y < -1e-6 ? (-h - o.y) / d.y : FAR);
    float a = dot(d.xz, d.xz);
    float b = dot(o.xz, d.xz);
    float r2 = dot(o.xz, o.xz);
    float tc = leave(a, b, r2 - RADIUS * RADIUS);
    float wt = K - slope * o.y;
    float wb = K + slope * o.y;
    float ac = a - slope * slope * d.y * d.y;
    float tt = leave(ac, b + slope * d.y * wt, r2 - wt * wt);
    float tb = leave(ac, b - slope * d.y * wb, r2 - wb * wb);
    float t = min(min(ty, tc), min(tt, tb));
    vec3 q = o + d * t;
    vec3 n;
    if (t == ty) {
      n = vec3(0.0, d.y > 0.0 ? 1.0 : -1.0, 0.0);
    } else {
      vec2 radial = normalize(q.xz);
      if (t == tc) n = vec3(radial.x, 0.0, radial.y);
      else n = normalize(vec3(radial.x, t == tt ? slope : -slope, radial.y));
    }
    power *= exp(-uSigma * t);
    float F = fresnelOut(clamp(dot(d, n), 0.0, 1.0), uIor);
    if (F < 1.0) {
      vec3 share = power * (1.0 - F);
      vec3 mid = refract(d, -n, uIor);
      vec3 seen;
      if (uSpread > 0.0) {
        float fan = uSpread * smoothstep(0.0, 0.5, dot(mid, n));
        vec3 warm = refract(d, -n, uIor - fan);
        vec3 cold = refract(d, -n, uIor + fan);
        if (dot(cold, cold) < 0.5) cold = mid;
        seen = vec3(crisp(warm).r, crisp(mid).g, crisp(cold).b);
      } else {
        seen = crisp(mid);
      }
      if (haze > 0.0) seen = mix(seen, hazy(mid), haze);
      light += share * seen;
      through += share;
    }
    power *= F;
    if (max(power.r, max(power.g, power.b)) < 0.012) {
      power = vec3(0.0);
      break;
    }
    o = q - n * 2e-4;
    d = reflect(d, n);
  }
  light += power * uAmbient;
  weight += through + power;
  float clear = min(through.r, min(through.g, through.b));
  vec3 color = light + (weight - clear) * uBackdrop;
  float level = max(color.r, max(color.g, color.b));
  if (level > 0.0) color *= uPeak * (1.0 - exp(-level / uPeak)) / level;
  fragColor = vec4(color, 1.0 - clear);
}
`,g=`
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,x=`
precision highp float;

uniform float uSize;
uniform vec3 uLight;
uniform vec3 uGlass;
uniform float uAngle;
uniform float uInk;
uniform vec3 uPage;

out vec4 fragColor;

const float TAU = 6.283185307179586;
const float RAD = 0.017453292519943295;

float hash(float n) {
  return fract(sin(n * 12.9898 + 4.1414) * 43758.5453);
}

vec3 decode(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  float t = max(-n.z, 0.0);
  n.x += n.x >= 0.0 ? -t : t;
  n.y += n.y >= 0.0 ? -t : t;
  n.z = -n.z;
  return normalize(n);
}

float box(vec3 d, float az, float pol, vec2 reach, vec2 soft, out vec2 at) {
  az *= RAD;
  pol *= RAD;
  at = vec2(0.0);
  vec3 c = vec3(sin(pol) * cos(az), sin(pol) * sin(az), cos(pol));
  float k = dot(d, c);
  if (k <= 0.05) return 0.0;
  vec3 u = vec3(-sin(az), cos(az), 0.0);
  vec3 v = cross(c, u);
  vec2 p = vec2(dot(d, u), dot(d, v)) / k;
  at = p / reach;
  vec2 e = 1.0 - smoothstep(reach - soft, reach + soft, abs(p));
  return e.x * e.y;
}

vec2 band(float a, float p, vec2 span, float count, float seed, vec2 fill) {
  float mid = 0.5 * (span.x + span.y) * RAD;
  float tall = 0.5 * (span.y - span.x) * RAD;
  float inside = 1.0 - smoothstep(tall - 0.008, tall + 0.008, abs(p - mid));
  float x = (a / TAU + 0.5 + seed) * count;
  float id = mod(floor(x), count);
  float wide = mix(fill.x, fill.y, hash(id + seed * 17.0));
  float edge = 0.008 * count / (TAU * max(sin(p), 0.3));
  float segment = 1.0 - smoothstep(wide - edge, wide + edge, abs(fract(x) - 0.5));
  return vec2(inside * segment, hash(id * 3.1 + seed * 29.0));
}

float panes(float x, float count, float seed) {
  float t = (clamp(x, -1.0, 1.0) * 0.5 + 0.5) * count;
  float id = min(floor(t), count - 1.0);
  float f = abs(t - id - 0.5);
  return (1.0 - 0.8 * smoothstep(0.46, 0.49, f)) * mix(0.6, 1.0, hash(id + seed));
}

void main() {
  vec2 e = (gl_FragCoord.xy - 0.5) / (uSize - 1.0) * 2.0 - 1.0;
  vec3 d = decode(e);
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  d = vec3(ca * d.x + sa * d.y, ca * d.y - sa * d.x, d.z);
  float p = acos(clamp(d.z, -1.0, 1.0));
  float a = atan(d.y, d.x);
  vec3 hot = mix(uLight, vec3(1.0), 0.25);
  vec3 lilac = mix(uLight, uGlass, 0.25);
  vec3 cool = mix(uGlass, uLight, 0.25);
  float lean = dot(d.xy, vec2(-0.866, 0.5));
  vec2 g = d.xy / (1.0 + max(d.z, -0.6));
  vec2 r = vec2(g.x * 0.8 + g.y * 0.6, g.y * 0.8 - g.x * 0.6);
  float blob = 0.5 + 0.5 * sin(r.x * 11.0 + 0.9) * sin(r.y * 9.0 - 0.4);
  float shift = 0.5 + 0.5 * sin(r.x * 5.0 - r.y * 6.0 + 2.2);
  float w = clamp(0.5 + 1.1 * lean + 0.25 * (shift - 0.5), 0.0, 1.0);
  vec3 ramp = mix(mix(cool, lilac, smoothstep(0.0, 0.35, w)), mix(uLight, hot, smoothstep(0.6, 1.0, w)), smoothstep(0.3, 0.65, w));
  float front = 1.0 - smoothstep(92.0 * RAD, 100.0 * RAD, p);
  float pane = r.x * 2.2 + 0.3;
  float sheet = mix(0.72, 1.0, mix(hash(floor(pane)), hash(floor(pane) + 1.0), smoothstep(0.3, 0.7, fract(pane))));
  vec3 light = ramp * (mix(4.0, 42.0, pow(w, 1.2)) * mix(0.55, 1.0, smoothstep(0.2, 0.8, blob)) * sheet * front);
  vec2 at;
  float k = box(d, -40.0, 98.0, vec2(0.6, 0.3), vec2(0.012), at);
  light += cool * (9.0 * k * mix(0.4, 1.0, smoothstep(-1.0, 0.8, at.x)) * panes(at.x, 2.0, 5.3));
  float warm = 0.5 + 0.5 * cos(a - 155.0 * RAD);
  vec3 tone = mix(lilac, uLight, smoothstep(0.05, 0.6, warm));
  float belt = smoothstep(116.0 * RAD, 119.0 * RAD, p) * (1.0 - smoothstep(158.0 * RAD, 160.5 * RAD, p));
  float rise = smoothstep(116.0 * RAD, 158.0 * RAD, p);
  float level = mix(0.6, 2.0, rise) * mix(0.7, 1.0, warm);
  vec2 b = band(a, p, vec2(124.0, 150.0), 5.0, 0.13, vec2(0.12, 0.3));
  level *= 1.0 + 0.9 * b.x * step(0.35, b.y);
  b = band(a, p, vec2(114.0, 162.0), 4.0, 0.57, vec2(0.455, 0.475));
  level *= mix(0.12, 1.0, b.x);
  level *= mix(0.2, 1.0, smoothstep(0.0, 0.012, abs(p - 138.0 * RAD) - 0.01));
  light += tone * (level * belt);
  k = box(d, 60.0, 140.0, vec2(0.3, 0.16), vec2(0.012), at);
  light += hot * (6.0 * k);
  light += mix(cool, vec3(1.0), 0.3) * 10.0 * box(d, 20.0, 78.0, vec2(0.04, 0.4), vec2(0.008), at);
  light += hot * 14.0 * box(d, 52.0, 74.0, vec2(0.3, 0.035), vec2(0.008), at);
  light += hot * 12.0 * box(d, -120.0, 84.0, vec2(0.035, 0.3), vec2(0.008), at);
  float behind = smoothstep(120.0 * RAD, 175.0 * RAD, p);
  light += mix(uGlass, uLight, 0.35) * (0.015 + 0.06 * behind);
  if (uInk > 0.5) {
    float luma = dot(light, vec3(0.2126, 0.7152, 0.0722));
    float cross = dot(uLight, uGlass);
    float warmth = max(dot(light, uLight) * dot(uGlass, uGlass) - dot(light, uGlass) * cross, 0.0);
    float chill = max(dot(light, uGlass) * dot(uLight, uLight) - dot(light, uLight) * cross, 0.0);
    vec3 ink = mix(uGlass * 0.7, uLight * mix(vec3(1.0), uLight, 0.7) * 0.9, warmth / max(warmth + chill, 1e-6));
    light = -(1.0 - exp(-luma * 0.24)) * max(uPage - ink, 0.0);
  }
  fragColor = vec4(light, 1.0);
}
`,y=`
precision highp float;

uniform sampler2D uSource;
uniform float uSourceSize;
uniform float uSize;
uniform float uSpread;

out vec4 fragColor;

vec3 decode(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  float t = max(-n.z, 0.0);
  n.x += n.x >= 0.0 ? -t : t;
  n.y += n.y >= 0.0 ? -t : t;
  n.z = -n.z;
  return normalize(n);
}

vec2 encode(vec3 d) {
  vec3 n = vec3(d.xy, -d.z);
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  vec2 e = n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
  return (e * 0.5 + 0.5) * ((uSourceSize - 1.0) / uSourceSize) + 0.5 / uSourceSize;
}

void main() {
  vec2 e = (gl_FragCoord.xy - 0.5) / (uSize - 1.0) * 2.0 - 1.0;
  vec3 n = decode(e);
  vec3 u = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 v = cross(n, u);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 144; i++) {
    float f = (float(i) + 0.5) / 144.0;
    float turn = float(i) * 2.39996323;
    vec3 d = normalize(n + (u * cos(turn) + v * sin(turn)) * (sqrt(f) * uSpread));
    float weight = 1.0 - 0.75 * f;
    sum += textureLod(uSource, encode(d), 3.0).rgb * weight;
    total += weight;
  }
  fragColor = vec4(sum / total, 1.0);
}
`,w=`
precision highp float;

uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uFirst;
uniform float uInk;
uniform float uThreshold;
uniform float uPeak;
uniform vec3 uBackdrop;

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 a = texture(uSource, vUv + uTexel * vec2(-1.0, -1.0));
  vec4 b = texture(uSource, vUv + uTexel * vec2(1.0, -1.0));
  vec4 c = texture(uSource, vUv + uTexel * vec2(-1.0, 1.0));
  vec4 d = texture(uSource, vUv + uTexel * vec2(1.0, 1.0));
  vec4 color = (a + b + c + d) * 0.125 + texture(uSource, vUv) * 0.5;
  if (uFirst > 0.5) {
    vec3 x = color.rgb - color.a * uBackdrop;
    if (uInk > 0.5) {
      color.rgb = min(x, 0.0);
    } else {
      x = max(x, 0.0);
      float level = max(x.r, max(x.g, x.b));
      float peak = -uPeak * log(1.0 - min(level / uPeak, 0.985));
      float knee = uThreshold * 0.6 + 1e-4;
      float soft = clamp(peak - uThreshold + knee, 0.0, 2.0 * knee);
      float keep = max(soft * soft / (4.0 * knee), peak - uThreshold) / max(level, 1e-4);
      color.rgb = x * keep;
    }
  }
  fragColor = color;
}
`,b=`
precision highp float;

uniform sampler2D uSource;
uniform sampler2D uBase;
uniform vec2 uTexel;
uniform float uKeep;

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 sum = texture(uSource, vUv) * 4.0;
  sum += texture(uSource, vUv + uTexel * vec2(-1.0, 0.0)) * 2.0;
  sum += texture(uSource, vUv + uTexel * vec2(1.0, 0.0)) * 2.0;
  sum += texture(uSource, vUv + uTexel * vec2(0.0, -1.0)) * 2.0;
  sum += texture(uSource, vUv + uTexel * vec2(0.0, 1.0)) * 2.0;
  sum += texture(uSource, vUv + uTexel * vec2(-1.0, -1.0));
  sum += texture(uSource, vUv + uTexel * vec2(1.0, -1.0));
  sum += texture(uSource, vUv + uTexel * vec2(-1.0, 1.0));
  sum += texture(uSource, vUv + uTexel * vec2(1.0, 1.0));
  fragColor = texture(uBase, vUv) + sum * (uKeep / 16.0);
}
`,S=`
precision highp float;

uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec3 uBackdrop;
uniform vec3 uTint;
uniform float uGlow;
uniform float uExposure;
uniform float uInk;
uniform float uSeed;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

void main() {
  vec4 scene = texture(uScene, vUv);
  vec3 bloom = texture(uBloom, vUv).rgb;
  float cover = clamp(scene.a, 0.0, 1.0);
  vec3 color;
  if (uInk < 0.5) {
    vec3 base = uBackdrop * (1.0 - cover);
    vec3 lit = max(scene.rgb + bloom * uTint * uGlow, 0.0) * uExposure;
    vec3 seen = 1.0 - exp(-lit);
    float peak = max(seen.r, max(seen.g, seen.b));
    seen = mix(seen, vec3(peak), smoothstep(0.8, 1.0, peak) * 0.6);
    color = base + (1.0 - base) * seen;
  } else {
    color = uBackdrop * (1.0 - cover) + scene.rgb + bloom * uGlow * 0.5;
  }
  float grain = hash(gl_FragCoord.xy + uSeed * 311.0) - 0.5;
  fragColor = vec4(encode(color) + grain / 255.0, 1.0);
}
`,M=(e,t,a)=>Math.min(a,Math.max(t,e)),k=(e,t)=>Number.isFinite(e)?e:t,F=(e,t)=>(e%t+t)%t,z=e=>e-Math.floor(e),C=e=>{let t=M(e,0,1);return t*t*(3-2*t)},A=e=>z(43758.5453*Math.sin(127.1*e+311.7)),E=e=>{let t=M(.676+.146*e,.259,.866);return t/Math.sqrt(1-t*t)},T=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4),P=(e,t,a)=>[e[0]+(t[0]-e[0])*a,e[1]+(t[1]-e[1])*a,e[2]+(t[2]-e[2])*a],R=(e,t,a,n,o,r)=>{let l=v/Math.max(o,.02),i=Math.max(1,Math.ceil(n/(1/240))),s=n/i,u=t,c=e;for(let e=0;e<i;e++)u+=(l*l*(a-c)-2*r*l*u)*s,c+=u*s;return[c,u]},j=e=>!!e&&"function"==typeof e.closest&&!!e.closest("a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true]"),I=e=>{let t=window.matchMedia("(prefers-reduced-motion: reduce)");return t.addEventListener("change",e),()=>t.removeEventListener("change",e)},L=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const GlassCoins = forwardRef<GlassCoinsRef, GlassCoinsProps>(function({colors:e=h,backgroundColor:t="#0a0a0a",pattern:a="stream",count:r=10,size:l=.36,thickness:i=.22,bevel:U=.16,spacing:D=1,speed:q=1,turn:B=90,spin:G=0,twist:N=0,rock:W=42,ripple:O=.22,drift:V=1,sway:H=1,depth:_=1,tilt:X=12,angle:Y=0,pitch:Q=0,yaw:K=0,centerX:Z=0,centerY:$=0,ior:J=1.45,dispersion:ee=.5,density:et=.4,frost:ea=.2,glow:en=1,intensity:eo=1,lightAngle:er=0,interactive:el=!0,flick:ei=1,pulse:es=1,parallax:eu=.5,paused:ec=!1,quality:eh=1,className:ev,style:ep,children:ed},em){let ef=useRef(null),eg=useRef(null),ex={colors:e,backgroundColor:t,pattern:a,count:r,size:l,thickness:i,bevel:U,spacing:D,speed:q,turn:B,spin:G,twist:N,rock:W,ripple:O,drift:V,sway:H,depth:_,tilt:X,angle:Y,pitch:Q,yaw:K,centerX:Z,centerY:$,ior:J,dispersion:ee,density:et,frost:ea,glow:en,intensity:eo,lightAngle:er,interactive:el,flick:ei,pulse:es,parallax:eu,paused:ec,quality:eh,reduced:useSyncExternalStore(I,L,()=>!1)},ey=useRef(ex);return useEffect(()=>{ey.current=ex,eg.current?.sync()}),useEffect(()=>{let e=ef.current;if(!e)return;let t=((e,t)=>{let a,n=e.ownerDocument,o=n.defaultView??window,r=n.createElement("canvas");r.setAttribute("aria-hidden","true"),r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none",e.prepend(r);try{a=new THREE.WebGLRenderer({canvas:r,alpha:!1,antialias:!1,powerPreference:"high-performance"})}catch{return r.remove(),null}if(!a.capabilities.isWebGL2)return a.dispose(),r.remove(),null;a.autoClear=!1;let l=a.getContext(),i=a.extensions.has("EXT_color_buffer_float")||a.extensions.has("EXT_color_buffer_half_float"),c=i?THREE.HalfFloatType:THREE.UnsignedByteType,I=0;try{let e=l.getInternalformatParameter(l.RENDERBUFFER,i?l.RGBA16F:l.RGBA8,l.SAMPLES);I=e&&e.length?Math.min(4,e[0]):0}catch{I=0}let L=n.createElement("canvas").getContext("2d",{willReadFrequently:!0}),U=new Map,D=e=>{let t=U.get(e);if(t)return t;if(!L||!e||(L.fillStyle="#010203",L.fillStyle=e,"#010203"===String(L.fillStyle)&&"#010203"!==e.trim().toLowerCase()))return null;L.clearRect(0,0,1,1),L.fillRect(0,0,1,1);let a=L.getImageData(0,0,1,1).data,n=[a[0]/255,a[1]/255,a[2]/255,a[3]/255];return U.size>32&&U.clear(),U.set(e,n),n},q=new Float32Array(3870),B=new Float32Array(3870),G=new Float32Array(3870),N=new THREE.BufferAttribute(q,3),W=new THREE.BufferAttribute(B,3),O=new THREE.BufferAttribute(G,3),V=[];for(let e=0;e<10;e+=2)for(let t=0;t<128;t++){let a=129*e+t,n=(e+1)*129+t;e>0&&V.push(a,a+1,n),e<8&&V.push(a+1,n+1,n)}let H=new THREE.InstancedBufferAttribute(new Float32Array(120),3),_=new THREE.InstancedBufferAttribute(new Float32Array(160),4),X=new THREE.InstancedBufferAttribute(new Float32Array(40),1);H.setUsage(THREE.DynamicDrawUsage),_.setUsage(THREE.DynamicDrawUsage),X.setUsage(THREE.DynamicDrawUsage);let Y=new THREE.InstancedBufferGeometry;Y.setAttribute("position",N),Y.setAttribute("aTrue",W),Y.setAttribute("aSmooth",O),Y.setAttribute("aOffset",H),Y.setAttribute("aQuat",_),Y.setAttribute("aScale",X),Y.setIndex(V),Y.instanceCount=0,Y.boundingSphere=new THREE.Sphere(new THREE.Vector3,1e9);let Q="",K=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);K.needsUpdate=!0;let Z={uViewProjection:{value:new THREE.Matrix4},uCamera:{value:new THREE.Vector3(0,0,d)},uEnv:{value:K},uSoft:{value:K},uEnvSize:{value:1024},uSoftSize:{value:128},uFrost:{value:.2},uShape:{value:new THREE.Vector3(.09,.02,.02)},uIor:{value:1.45},uSpread:{value:.01},uSigma:{value:new THREE.Vector3},uBackdrop:{value:new THREE.Vector3},uAmbient:{value:new THREE.Vector3},uPeak:{value:3.5},uDome:{value:.12}},$=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:Z,vertexShader:m,fragmentShader:f,depthTest:!1,depthWrite:!1,transparent:!0,side:THREE.FrontSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}),J=new THREE.Mesh(Y,$);J.frustumCulled=!1;let ee=new THREE.Scene;ee.add(J);let et=(e,t)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:t,vertexShader:g,fragmentShader:e,depthTest:!1,depthWrite:!1,blending:THREE.NoBlending}),ea={uSize:{value:1024},uLight:{value:new THREE.Vector3},uGlass:{value:new THREE.Vector3},uAngle:{value:0},uInk:{value:0},uPage:{value:new THREE.Vector3}},en=et(x,ea),eo={uSource:{value:null},uSourceSize:{value:1024},uSize:{value:128},uSpread:{value:.5}},er=et(y,eo),el={uSource:{value:null},uTexel:{value:new THREE.Vector2},uFirst:{value:0},uInk:{value:0},uThreshold:{value:2.4},uPeak:{value:3.5},uBackdrop:{value:new THREE.Vector3}},ei=et(w,el),es={uSource:{value:null},uBase:{value:null},uTexel:{value:new THREE.Vector2},uKeep:{value:.42}},eu=et(b,es),ec={uScene:{value:null},uBloom:{value:null},uBackdrop:{value:new THREE.Vector3},uTint:{value:new THREE.Vector3(1,1,1)},uGlow:{value:.6},uExposure:{value:1},uInk:{value:0},uSeed:{value:0}},eh=et(S,ec),ev=new THREE.PlaneGeometry(2,2),ep=new THREE.Mesh(ev,eh);ep.frustumCulled=!1;let ed=new THREE.Scene;ed.add(ep);let em=new THREE.OrthographicCamera(-1,1,1,-1,0,1),ef=new THREE.PerspectiveCamera(30,1,.1,60);ef.position.set(0,0,d);let eg=(e,t,a)=>new THREE.WebGLRenderTarget(Math.max(1,e),Math.max(1,t),{type:c,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,samples:a}),ex=null,ey=null,ew=null,eb=[],eS=[],eM=!1,ek=!1,eF=!0,ez=0,eC=0,eA=1,eE=1,eT=1,eP=1,eR=40,ej=0,eI=0,eL=0,eU=0,eD=!0,eq=0,eB=.37,eG=0,eN=0,eW=!1,eO="",eV=[.039,.039,.039],eH=0,e_=0,eX=0,eY=0,eQ=0,eK=0,eZ=null,e$=null,eJ=new Float32Array(120),e0=new Float32Array(160),e1=new Float32Array(40),e2=new Float32Array(40),e3=new Float32Array(40),e5=new Float32Array(40),e4=new Float32Array(40),e6=new Float32Array(40),e9=new Float32Array(40).fill(NaN),e8=new Float32Array(40).fill(1),e7=new Float32Array(40),te=new Float32Array(40).fill(1/0),tt=new Float32Array(40),ta=new Float32Array(40),tn=new Float32Array(40),to=[],tr=new THREE.Matrix4,tl=new THREE.Vector3,ti=new THREE.Vector3,ts=new THREE.Vector3,tu=new THREE.Vector3,tc=new THREE.Vector3,th=new THREE.Vector3,tv=new THREE.Quaternion,tp=new THREE.Quaternion,td=new THREE.Quaternion,tm=new THREE.Quaternion,tf=new THREE.Euler,tg=new THREE.Vector3,tx=()=>o.performance.now()/1e3,ty=()=>{let e=t.current;return eF&&!n.hidden&&!e.paused&&!e.reduced},tw=()=>{let e=t.current;return e.interactive&&!e.reduced&&!e.paused&&!eM&&!ek},tb=()=>Math.min(2*M(k(t.current.quality,1),.25,1)*eP,Math.sqrt(5e6/Math.max(1,eA*eE))),tS=()=>{ew?.dispose(),eb.forEach(e=>e.dispose()),eS.forEach(e=>e.dispose()),ew=null,eb=[],eS=[]},tM=(e,t)=>{ep.material=e,a.setRenderTarget(t),a.render(ed,em)},tk=()=>{let n,r,l,i,s,c,m,f,g,x,y,w,b,S;if(eM||ek||!ew||!eb.length)return;let R=t.current,j=M(k(R.thickness,.22),.04,.7)/2,I=M(k(R.bevel,.16),.02,.95)*j;((e,t)=>{let a=`${e.toFixed(5)}|${t.toFixed(5)}`;if(a===Q)return;Q=a;let n=Math.SQRT1_2;[[0,e,0,1,0,1],[.5-t,e,0,1,0,1],[.5-t,e,n,n,0,1],[.5,e-t,n,n,1,0],[.5,e-t,1,0,1,0],[.5,t-e,1,0,1,0],[.5,t-e,n,-n,1,0],[.5-t,-e,n,-n,0,-1],[.5-t,-e,0,-1,0,-1],[0,-e,0,-1,0,-1]].forEach(([e,t,a,n,o,r],l)=>{for(let i=0;i<=128;i++){let s=i/128*v,u=Math.cos(s),c=Math.sin(s),h=(129*l+i)*3;q[h]=e*u,q[h+1]=t,q[h+2]=e*c,B[h]=a*u,B[h+1]=n,B[h+2]=a*c,G[h]=o*u,G[h+1]=r,G[h+2]=o*c}}),N.needsUpdate=!0,W.needsUpdate=!0,O.needsUpdate=!0})(j,I),n=t.current,eW=.2126*(eV=(()=>{let a=D(t.current.backgroundColor);if(a&&a[3]>.5)return[a[0],a[1],a[2]];let n=e.parentElement;for(;n;){let e=D(o.getComputedStyle(n).backgroundColor);if(e&&e[3]>.5)return[e[0],e[1],e[2]];n=n.parentElement}return[.039,.039,.039]})())[0]+.7152*eV[1]+.0722*eV[2]>.5,r=D(n.colors?.[0]??h[0])??[.32,.15,1,1],l=D(n.colors?.[1]??h[1])??[1,.62,.99,1],i=[T(r[0]),T(r[1]),T(r[2])],s=[T(l[0]),T(l[1]),T(l[2])],c=[T(eV[0]),T(eV[1]),T(eV[2])],m=P(s,i,.5),f=k(n.lightAngle,0)*p,g=[i.join(","),s.join(","),c.join(","),f.toFixed(4),+!!eW].join("|"),x=M(k(n.density,.4),0,4)*(eW?1.7:1),y=P(i,[1,1,1],.3),Z.uSigma.value.set(-Math.log(M(y[0],.03,1))*x,-Math.log(M(y[1],.03,1))*x,-Math.log(M(y[2],.03,1))*x),Z.uBackdrop.value.set(c[0],c[1],c[2]),Z.uPeak.value=eW?1e4:3.5,w=[c[0]-.7*i[0],c[1]-.7*i[1],c[2]-.7*i[2]],eW?Z.uAmbient.value.set(-.25*w[0],-.25*w[1],-.25*w[2]):Z.uAmbient.value.set(.9*m[0],.9*m[1],.9*m[2]),el.uBackdrop.value.set(c[0],c[1],c[2]),el.uInk.value=+!!eW,ec.uBackdrop.value.set(c[0],c[1],c[2]),ec.uInk.value=+!!eW,S=Math.max((b=P(i,s,.6))[0],b[1],b[2],.001),ec.uTint.value.set(.1+.9*b[0]/S,.1+.9*b[1]/S,.1+.9*b[2]/S),g===eO&&ex||(eO=g,ex||((ex=eg(1024,1024,0)).texture.generateMipmaps=!0,ex.texture.minFilter=THREE.LinearMipmapLinearFilter),ey||(ey=eg(128,128,0)),ea.uLight.value.set(s[0],s[1],s[2]),ea.uGlass.value.set(i[0],i[1],i[2]),ea.uAngle.value=f,ea.uInk.value=+!!eW,ea.uPage.value.set(c[0],c[1],c[2]),tM(en,ex),eo.uSource.value=ex.texture,tM(er,ey),Z.uEnv.value=ex.texture,Z.uSoft.value=ey.texture),(()=>{let e=t.current,a=e.pattern,n=Math.round(M(k(e.count,10),1,40)),o=eA/eE,r=Math.min(1,o),l=2*M(k(e.size,.36),.04,1.2)*r,i=M(k(e.spacing,1),.2,6),s=i*l,u="ring"===a,c=u?Math.round(k(e.twist,0)*n)/n:k(e.twist,0),h=u?Math.round(k(e.ripple,.22)*n)/n:k(e.ripple,.22),m=k(e.spin,0),f=M(k(e.rock,42),-360,360)*p,g=k(e.turn,90)*p,x=k(e.drift,1),y=M(k(e.sway,1),0,3),w=M(k(e.depth,1),0,3),b=M(k(e.tilt,12),-90,90)*p,S=eB,T=Math.hypot(1,o)/1.2713,P=o<.9,R=0,j=1,I=1,L=1;"stream"===a?R=-Math.atan2(1,.82*o):"helix"===a?(R=P?-Math.PI/2:0,j=Math.min(1,((P?o:1)-.06)/(l*(1.2+1.2*y)))):"wave"===a?(R=P?-Math.PI/2:0,j=Math.min(1,(2*(P?1:o)-.36)/((n-1)*s+l))):"ring"===a?j=Math.min(1,(r-.05)/(n*s/v+.55*l)):"grid"===a&&(I=Math.round(M(Math.sqrt(n*o),1,n)),L=Math.ceil(n/I),j=Math.min(1,(2*o-.12)/((I-1)*s+l),1.88/((L-1)*s+l))),tf.set(k(e.pitch,0)*p,k(e.yaw,0)*p,k(e.angle,0)*p+R,"YXZ"),tp.setFromEuler(tf),tf.set(eY,eX,0,"YXZ"),td.setFromEuler(tf),tp.premultiply(td);let U=M(k(e.centerX,0),-2,2)*o,D=-M(k(e.centerY,0),-2,2),q=Math.tan(30*p/2);for(let e=0;e<n;e++){let t=0,u=0,p=0,k=e,P=1;if(tu.set(1,0,0),tc.set(0,0,1),"ring"===a){let a=v*(k=e+x*S)/n+Math.PI/2,o=n*s/v;t=o*Math.cos(a),u=o*Math.sin(a),p=.5*w*l*Math.sin(v*(h*k-S)),tu.set(-Math.sin(a),Math.cos(a),0)}else if("helix"===a){k=F(e+x*S,n);let a=l*(.6+1.2*y),o=v*k/8,r=.6*s,i=a*v/8;t=(k-n/2)*r,u=a*Math.cos(o),p=a*w*Math.sin(o),tu.set(r,-i*Math.sin(o),i*w*Math.cos(o)).normalize(),tc.set(0,Math.cos(o),Math.max(w,.05)*Math.sin(o)),P=C(Math.min(k,n-k)/.85)}else if("wave"===a){let a=v*(h*e-x*S);t=(e-(n-1)/2)*s,u=.8*y*l*Math.sin(a),p=.8*w*l*Math.cos(a)}else if("grid"===a){let a=Math.floor(e/I),o=e-a*I,r=Math.min(I,n-a*I);k=o+a,t=(o-(r-1)/2)*s,u=((L-1)/2-a)*s,p=.35*w*l*Math.sin(v*(h*k-x*S)),tu.set(Math.SQRT1_2,Math.SQRT1_2,0)}else if("vortex"===a){k=F(e+x*S,n);let a=l/(.6*r),s=i*a,c=Math.log(1+1.15*a)/v,h=.72*Math.hypot(1,o),d=s*k,m=h*Math.exp(c*s*(k-n));t=m*Math.cos(d),u=m*Math.sin(d),p=.6*w*(m/h-.5),tu.set(c*Math.cos(d)-Math.sin(d),c*Math.sin(d)+Math.cos(d),0).normalize(),P=a*m/l*C(Math.min(k,n-k)/.9)}else if("float"===a){let a=A(3.1*e+1),r=A(5.7*e+2),l=A(7.3*e+3),s=v*x*S;t=((e+.5+.6*(A(1.7*e+5)-.5))/n-.5)*1.8*o*i,u=(z(.5+.618034*e)-.5)*1.6*i,p=(a-.5)*1.3*w,t+=.07*y*Math.sin(s+v*r),u+=.1*y*Math.cos(s*(l>.5?2:1)+v*l),p+=.12*y*w*Math.sin(s+v*a),tu.set(Math.cos(v*l),Math.sin(v*l),0),P=.75+.5*A(9.1*e+4)}else{let a=((k=F(e+x*S,n))-.57*n)*s/24;for(let e=0;e<24;e++){let e=w*E(t/T)/T,n=w*E((t+.5*a/Math.sqrt(1+e*e))/T)/T;t+=a/Math.sqrt(1+n*n)}let o=M(t/T,-2.86,1.3),r=.676+.146*o;p=w*((.7369-Math.sqrt(1-r*r))/.146+(t/T-o)*E(o));let l=v*t/(3.05*T),i=.19*y*T;u=i*Math.sin(l),tu.set(1,i*v/(3.05*T)*Math.cos(l),0).normalize(),P=C(Math.min(k,n-k)/.85)}let R=.72*Math.sin(v*(S-h*k))+.28*Math.sin(v*(2*S+2*h*k)+1.3),B=g+Math.PI*(c*k+m*S)+f*R;tl.crossVectors(tc,tu),1e-8>tl.lengthSq()&&tl.set(0,1,0),tl.normalize(),tc.crossVectors(tu,tl).normalize(),tc.multiplyScalar(Math.cos(b)).addScaledVector(tl,Math.sin(b)),tl.crossVectors(tc,tu).normalize(),ti.copy(tc).multiplyScalar(Math.cos(B)).addScaledVector(tu,Math.sin(B)),ts.crossVectors(tl,ti),tr.makeBasis(tl,ti,ts),tv.setFromRotationMatrix(tr).premultiply(tp),0!==e4[e]&&(tg.set(e8[e],e7[e],0),tv.premultiply(tm.setFromAxisAngle(tg,e4[e]))),th.set(t*j,u*j,p*j).applyQuaternion(tp);let G=th.x+U,N=th.y+D,W=Math.min(th.z,d-.6),O=l*j*P;eJ[3*e]=G,eJ[3*e+1]=N,eJ[3*e+2]=W,e0[4*e]=tv.x,e0[4*e+1]=tv.y,e0[4*e+2]=tv.z,e0[4*e+3]=tv.w,e1[e]=O;let V=(d-W)*q;e2[e]=eA/2+G/V*(eE/2),e3[e]=eE/2-N/V*(eE/2),e5[e]=.5*O/V*(eE/2)}eN=n,to.length=0;for(let e=0;e<n;e++)e1[e]>.004&&to.push(e);to.sort((e,t)=>eJ[3*e+2]-eJ[3*t+2]);let B=H.array,G=_.array,N=X.array;to.forEach((e,t)=>{B[3*t]=eJ[3*e],B[3*t+1]=eJ[3*e+1],B[3*t+2]=eJ[3*e+2],G[4*t]=e0[4*e],G[4*t+1]=e0[4*e+1],G[4*t+2]=e0[4*e+2],G[4*t+3]=e0[4*e+3],N[t]=e1[e]}),H.needsUpdate=!0,_.needsUpdate=!0,X.needsUpdate=!0,Y.instanceCount=to.length})(),ef.aspect=eA/eE,ef.updateProjectionMatrix(),ef.updateMatrixWorld(),Z.uViewProjection.value.multiplyMatrices(ef.projectionMatrix,ef.matrixWorldInverse),Z.uShape.value.set(j,I,I);let L=M(k(R.ior,1.45),1.05,2.4);Z.uIor.value=L,Z.uFrost.value=M(k(R.frost,.2),0,1),Z.uSpread.value=Math.min(.008*M(k(R.dispersion,.5),0,4),L-1.02),a.setRenderTarget(ew),a.setClearColor(0,0),a.clear(),a.render(ee,ef);let U=ew;eb.forEach((e,t)=>{el.uSource.value=U.texture,el.uTexel.value.set(1/U.width,1/U.height),el.uFirst.value=+(0===t),tM(ei,e),U=e});let V=eb[eb.length-1];for(let e=eb.length-2;e>=0;e--)es.uSource.value=V.texture,es.uBase.value=eb[e].texture,es.uTexel.value.set(1/V.width,1/V.height),tM(eu,eS[e]),V=eS[e];ec.uScene.value=ew.texture,ec.uBloom.value=V.texture,ec.uGlow.value=.55*M(k(R.glow,1),0,3),ec.uExposure.value=M(k(R.intensity,1),0,4),ec.uSeed.value=eG,tM(eh,null)},tF=(e,t,a,n)=>{if(0===e4[e]&&0===e6[e])e8[e]=t,e7[e]=a,e6[e]=n;else{let o=t*e8[e]+a*e7[e];e6[e]+=n*(o>=0?1:-1)*Math.max(Math.abs(o),.4)}e6[e]=M(e6[e],-30,30),e9[e]=NaN};function tz(e){if(ez=0,eM||ek)return;let a=eC?Math.max(0,(e-eC)/1e3):0,n=eC?Math.min(.05,a):1/60;eC=e;let r=t.current;eq+=n,eB+=n*M(k(r.speed,1),-8,8)/5,eG=(eG+.618034)%1;let l=M(k(r.parallax,.5),0,2);[eX,eQ]=R(eX,eQ,.2*eH*l,n,.9,1),[eY,eK]=R(eY,eK,.14*e_*l,n,.9,1);for(let e=0;e<40;e++){if(te[e]<=eq&&(tF(e,ta[e],tn[e],tt[e]),te[e]=1/0),0===e4[e]&&0===e6[e])continue;if(Math.abs(e6[e])>2.6){e6[e]*=Math.exp(-(1.5*n)),e4[e]+=e6[e]*n,e9[e]=NaN;continue}Number.isNaN(e9[e])&&(e9[e]=v*Math.round((e4[e]+.32*e6[e])/v));let[t,a]=R(e4[e],e6[e],e9[e],n,.75,1);.002>Math.abs(t-e9[e])&&.02>Math.abs(a)?(e4[e]=0,e6[e]=0,e9[e]=NaN):(e4[e]=t,e6[e]=a)}let i=!1;if(eR>0?eR--:a>0&&eD&&(ej++,eL+=a,a>.024&&eI++),ej>=60){let e=eL/ej,t=eI>36;ej=0,eI=0,eL=0,eU>0&&e>.9*eU?(eP=Math.min(1,eP/.8),eD=!1,i=!0):t&&eP>.5?(eU=e,eP=Math.max(.5,.8*eP),i=!0):eU=0}i?tA():tk(),ty()&&!ez&&(ez=o.requestAnimationFrame(tz))}function tC(){!eM&&!ek&&!ez&&ty()&&(eC=0,ez=o.requestAnimationFrame(tz))}let tA=()=>{if(eM)return;let t=e.getBoundingClientRect();eA=Math.max(1,e.clientWidth||t.width),eE=Math.max(1,e.clientHeight||t.height),eT=tb(),eR=24,a.setPixelRatio(eT),a.setSize(eA,eE,!1);let n=r.width,o=r.height;tS(),ew=eg(n,o,I);let l=Math.round(M(Math.floor(Math.log2(Math.min(n,o)/8)),3,7));for(let e=1;e<=l;e++)eb.push(eg(n>>e,o>>e,0)),eS.push(eg(n>>e,o>>e,0));tk(),tC()},tE=(t,a)=>{let n=e.getBoundingClientRect();return n.width<=0||n.height<=0?null:{x:(t-n.left)*(eA/n.width),y:(a-n.top)*(eE/n.height)}},tT=(e,a)=>{let n=t.current,o=tw()?tE(e,a):null;if(!o){eZ=null;return}eH=M(o.x/eA*2-1,-1,1),e_=M(o.y/eE*2-1,-1,1);let r=tx(),l=eZ;eZ={x:o.x,y:o.y,t:r};let i=M(k(n.flick,1),0,3);if(!l||i<=0)return;let s=o.x-l.x,u=o.y-l.y,c=Math.hypot(s,u);if(c<.5)return;let h=c/Math.max(r-l.t,.004)/Math.min(eA,eE),v=(o.x+l.x)/2,p=(o.y+l.y)/2;for(let e=0;e<eN;e++){let t=e5[e];if(t<3)continue;let a=v-e2[e],n=p-e3[e];if(a*a+n*n>t*t)continue;let o=M(9*h,1.5,24)*i*Math.min(c/(2*t),1);tF(e,u/c,s/c,o)}tC()},tP=(e,t,a)=>{if(!tw()||a<=0)return;let n=Math.min(eA,eE);for(let o=0;o<eN;o++){let r=e2[o]-e,l=e3[o]-t,i=Math.hypot(r,l),s=i>1?r/i:1,u=i>1?l/i:0;te[o]=eq+i/n*.55,tt[o]=15*a/(1+i/n*1.6),ta[o]=u,tn[o]=s}tC()},tR=()=>{eH=0,e_=0,eZ=null},tj=e=>{"touch"!==e.pointerType&&tT(e.clientX,e.clientY)},tI=e=>{if("touch"===e.pointerType||0!==e.button||j(e.target))return;let a=tE(e.clientX,e.clientY);a&&tP(a.x,a.y,M(k(t.current.pulse,1),0,3))},tL=e=>{"touch"!==e.pointerType&&tR()},tU=e=>{let t=e.changedTouches[0];t&&(e$={id:t.identifier,x:t.clientX,y:t.clientY,t:tx()},eZ=null,tT(t.clientX,t.clientY))},tD=e=>{let t=Array.from(e.touches).find(e=>!e$||e.identifier===e$.id)??e.touches[0];t&&tT(t.clientX,t.clientY)},tq=e=>{let a=e$;if(e$=null,tR(),!a||j(e.target))return;let n=Array.from(e.changedTouches).find(e=>e.identifier===a.id);if(!n||Math.hypot(n.clientX-a.x,n.clientY-a.y)>10||tx()-a.t>.5)return;let o=tE(n.clientX,n.clientY);o&&tP(o.x,o.y,M(k(t.current.pulse,1),0,3))},tB=()=>{e$=null,tR()},tG=()=>{eC=0,n.hidden||tC()},tN=e=>{e.preventDefault(),ek=!0,o.cancelAnimationFrame(ez),ez=0},tW=()=>{ek=!1,ex=null,ey=null,eO="",ew=null,eb=[],eS=[],tA()};e.addEventListener("pointermove",tj),e.addEventListener("pointerdown",tI),e.addEventListener("pointerleave",tL),e.addEventListener("touchstart",tU,{passive:!0}),e.addEventListener("touchmove",tD,{passive:!0}),e.addEventListener("touchend",tq,{passive:!0}),e.addEventListener("touchcancel",tB,{passive:!0}),n.addEventListener("visibilitychange",tG),r.addEventListener("webglcontextlost",tN),r.addEventListener("webglcontextrestored",tW);let tO=new ResizeObserver(tA);tO.observe(e);let tV=new IntersectionObserver(e=>{eF=e.some(e=>e.isIntersecting),eC=0,eF&&tC()},{rootMargin:"80px"});tV.observe(e);let tH=new MutationObserver(()=>{eM||ek||ez||tk()});return tH.observe(n.documentElement,{attributes:!0,attributeFilter:["class","style","data-theme"]}),tA(),{sync:()=>{if(!eM&&!ek){if(Math.abs(tb()-eT)>.001)return void tA();ez||tk(),tC()}},pulse:(e=.5,a=.5)=>{tP(M(e,0,1)*eA,M(a,0,1)*eE,M(k(t.current.pulse,1),0,3)||1)},destroy:()=>{eM=!0,o.cancelAnimationFrame(ez),ez=0,e.removeEventListener("pointermove",tj),e.removeEventListener("pointerdown",tI),e.removeEventListener("pointerleave",tL),e.removeEventListener("touchstart",tU),e.removeEventListener("touchmove",tD),e.removeEventListener("touchend",tq),e.removeEventListener("touchcancel",tB),n.removeEventListener("visibilitychange",tG),r.removeEventListener("webglcontextlost",tN),r.removeEventListener("webglcontextrestored",tW),tO.disconnect(),tV.disconnect(),tH.disconnect(),tS(),ex?.dispose(),ey?.dispose(),K.dispose(),Y.dispose(),ev.dispose(),[$,en,er,ei,eu,eh].forEach(e=>e.dispose()),a.dispose(),a.forceContextLoss(),r.remove()}}})(e,ey);return eg.current=t,()=>{t?.destroy(),eg.current=null}},[]),useImperativeHandle(em,()=>({pulse:(e,t)=>eg.current?.pulse(e,t)}),[]),(
    <div
      ref={ef}
      className={cn(ev?.includes("absolute") ? "" : "relative", "isolate h-full min-h-[240px] w-full overflow-hidden", ev)}
      style={{ backgroundColor: t, ...ep }}
    >
      {ed && <div className="relative z-10 h-full w-full">{ed}</div>}
    </div>
  )});GlassCoins.displayName = "GlassCoins";

export default GlassCoins;
