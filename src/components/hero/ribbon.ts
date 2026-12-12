/* 히어로 코어 "꼬인 리본" (2026-12-12, 소유자가 시안 A 유리 막대 / B 꼬인 리본 / C 크리스털 막대 중 B를 골랐다)
   - 오른쪽 위 → 왼쪽 아래 대각선으로 놓인 얇은 띠가 길이 방향으로 꼬여 있고, 꼬임이 천천히 풀렸다 감긴다.
   - 색: 보는 각도(표면 법선 · 시선)와 반사 방향으로 홀로그램 5색(--holo-a~e) 중 어디를 볼지 정한다 → 물체가 기울면 색이 흐른다.
     바탕은 검은 크롬처럼 어둡게 두고, 조명 반사와 비스듬한 가장자리에만 색이 올라온다 (무지개 띠를 칠해서 돌리던 방식은 촌스럽다는 피드백).
   - 형태 출렁임은 아주 작게(띠 두께 방향 ±0.02). "너무 일그러진다"는 피드백 때문 — 액체 느낌은 꼬임과 색의 결이 흐르는 것으로 낸다.
   - WebGL 셰이더 한 장(레이마칭). three.js 같은 라이브러리 없음. 리본을 감싸는 원통 밖 픽셀은 바로 건너뛴다.
   - 계단 현상: 레이마칭은 픽셀마다 광선 하나라 꼬인 리본이 자기 자신을 가리는 안쪽 경계와 얇은 하이라이트가 계단처럼 깨진다
     (소유자 피드백). 리본을 텍스처에 그린 뒤 FXAA 후처리 한 번을 거쳐 화면에 낸다.
   - WebGL을 못 쓰면 null을 돌려주고, 호출하는 쪽은 코어 없이 입자만 보여 준다. */

export type RibbonFrame = {
  time: number;
  yaw: number; // 화면 세로축 둘레 회전 — 좌우로 돌아 보는 각도가 바뀐다
  tilt: number; // 위쪽 끝이 앞으로 나왔다 들어간다
  sway: number; // 화면 안에서의 기울기(대각선 각도) 보정
  kick: number; // 마우스를 빨리 움직이면 커지는 추가 꼬임 (-1.2 ~ 1.2)
};

export type Ribbon = {
  resize: (cssSize: number, dpr: number) => void;
  render: (f: RibbonFrame) => void;
  dispose: () => void;
};

const VERT = `attribute vec2 a; varying vec2 vUv; void main(){ vUv = a; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uTime;
uniform vec2 uTwist;   // 꼬임: x = 길이당 회전량, y = 위상 — 시간·마우스로만 정해지므로 JS에서 한 번 계산해 넘긴다
uniform mat3 uRot;     // 물체 → 화면 공간
uniform mat3 uRotInv;  // 화면 → 물체 공간
uniform float uPx;     // 픽셀 하나의 크기(거리 1 기준)
uniform sampler2D uPal; // 홀로그램 5색을 고리로 이은 64px 팔레트(선형 RGB) — 픽셀마다 5색을 보간하는 대신 한 번 읽는다
varying vec2 vUv;

float sdRoundBox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }

// 꼬인 리본 — 길이(y) 방향으로 꼬이고, 양 끝으로 갈수록 폭이 좁아진다
float map(vec3 p) {
  float a = p.y * uTwist.x + uTwist.y;
  float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p.z += 0.02 * sin(p.y * 3.0 + uTime);
  float e = clamp(abs(p.y) / 1.2, 0.0, 1.0);
  float w = 0.3 * (1.0 - 0.35 * e * e);
  return sdRoundBox(p, vec3(w, 1.15, 0.032), 0.03) * 0.55; // 꼬임 때문에 거리가 부풀므로 보폭을 줄인다
}

// e: 미분 간격 — 픽셀 크기에 맞춰 넓힌다 (얇은 가장자리에서 법선이 픽셀마다 튀어 점선처럼 보이는 것을 막는다)
vec3 calcNormal(vec3 p, float e) {
  const vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

// h(0~1, 반복)에 해당하는 홀로그램 색 — 팔레트 텍스처가 REPEAT라 fract가 필요 없다
vec3 holo(float h) {
  return texture2D(uPal, vec2(h, 0.5)).rgb;
}

// 가짜 스튜디오 조명 — 대부분 어둡고, 길쭉한 소프트박스 하나와 가는 스트립 몇 개만 밝다 (검은 크롬에 비치는 조명)
float env(vec3 r) {
  float key = smoothstep(0.30, 0.12, abs(r.x + 0.42)) * smoothstep(0.05, 0.35, r.y) * smoothstep(0.98, 0.85, r.y) * smoothstep(-0.1, 0.3, r.z);
  // 스트립이 너무 가늘면 리본의 얇은 가장자리에서 픽셀보다 작은 선이 되어 점선처럼 깨진다 — 조금 넓게 둔다
  float strip1 = smoothstep(0.11, 0.0, abs(r.x - 0.62)) * smoothstep(-0.3, 0.4, r.z);
  float strip2 = smoothstep(0.08, 0.0, abs(r.y + 0.18)) * smoothstep(0.0, 0.6, r.z) * 0.5;
  float horizon = smoothstep(0.3, 0.0, abs(r.y)) * 0.05;
  float amb = 0.018 + 0.03 * (r.y * 0.5 + 0.5);
  return key * 1.5 + strip1 * 0.9 + strip2 + horizon + amb;
}

vec3 shade(vec3 n, vec3 v, vec3 pL) {
  float cosI = clamp(dot(n, v), 0.0, 1.0);
  vec3 r = reflect(-v, n);
  float F = 0.04 + 0.96 * pow(1.0 - cosI, 5.0);
  // 어떤 색이 보일지는 보는 각도와 반사 방향이 정한다. 물체에 붙은 느린 결을 더해 색이 액체처럼 번진다
  float h = (1.0 - cosI) * 1.1 + r.y * 0.22 + r.x * 0.12
          + 0.16 * sin(pL.y * 1.6 + uTime * 0.22) + 0.07 * sin((pL.x + pL.z) * 3.0 - uTime * 0.17);
  vec3 iri = holo(h);
  // 무채색 크롬 반사에 홀로그램 색을 입힌다 — 정면은 옅게, 비스듬한 가장자리일수록 진하게
  vec3 tint = mix(vec3(1.0), iri * 1.15, 0.55 + 0.4 * (1.0 - cosI));
  vec3 col = vec3(0.012, 0.013, 0.018);
  col += iri * 0.035;
  col += tint * env(r) * (0.35 + 0.65 * F) * 1.35;
  col += iri * pow(1.0 - cosI, 3.0) * 0.26;
  col += vec3(pow(max(dot(r, vec3(-0.42, 0.62, 0.66)), 0.0), 90.0)) * 0.6;
  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  return pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
}

void main() {
  vec3 ro = vec3(0.0, 0.0, 3.4);
  vec3 rd = normalize(vec3(vUv * 0.364, -1.0)); // 시야각 40°
  vec3 o = uRotInv * ro;
  vec3 d = uRotInv * rd;
  // 리본을 감싸는 원통(반지름 0.33, 길이 ±1.17) 밖이면 바로 끝낸다 — 리본은 축에서 최대 약 0.31
  float qa = d.x * d.x + d.z * d.z;
  float qb = o.x * d.x + o.z * d.z;
  float qc = o.x * o.x + o.z * o.z - 0.1089;
  float h = qb * qb - qa * qc;
  if (qa < 1e-5 || h < 0.0) { gl_FragColor = vec4(0.0); return; }
  h = sqrt(h);
  float t = (-qb - h) / qa;
  float t1 = (-qb + h) / qa;
  if (abs(d.y) > 1e-5) {
    float ya = (-1.17 - o.y) / d.y;
    float yb = (1.17 - o.y) / d.y;
    t = max(t, min(ya, yb));
    t1 = min(t1, max(ya, yb));
  }
  t = max(t, 0.0);
  if (t >= t1) { gl_FragColor = vec4(0.0); return; }
  float best = 1e9;
  float tb = t;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    float dist = map(o + d * t);
    float foot = uPx * t; // 이 거리에서 픽셀 하나의 크기
    float ratio = dist / foot;
    if (ratio < best) { best = ratio; tb = t; }
    if (dist < max(0.0005, foot * 0.3)) { hit = true; tb = t; break; } // 픽셀보다 작게 다가갈 필요는 없다
    t += dist;
    if (t > t1) break;
  }
  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.2, best); // 가장자리 안티에일리어싱
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec3 pL = o + d * tb;
  vec3 n = uRot * calcNormal(pL, max(0.0015, uPx * tb * 0.5));
  gl_FragColor = vec4(shade(n, -rd, pL) * alpha, alpha);
}`;

// FXAA — 주변 4픽셀의 밝기 차로 경계의 방향을 찾고, 그 방향으로 몇 번 더 읽어 섞는다.
// 밝기 차가 거의 없는 곳(대부분의 픽셀)은 그대로 내보내 가볍다. 색은 premultiplied RGBA 그대로 섞으므로 윤곽의 알파도 부드러워진다.
const FXAA = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;
void main() {
  vec2 inv = 1.0 / uRes;
  vec2 uv = gl_FragCoord.xy * inv;
  vec4 m = texture2D(uTex, uv);
  const vec3 L = vec3(0.299, 0.587, 0.114);
  float lNW = dot(texture2D(uTex, uv + vec2(-1.0, 1.0) * inv).rgb, L);
  float lNE = dot(texture2D(uTex, uv + vec2(1.0, 1.0) * inv).rgb, L);
  float lSW = dot(texture2D(uTex, uv + vec2(-1.0, -1.0) * inv).rgb, L);
  float lSE = dot(texture2D(uTex, uv + vec2(1.0, -1.0) * inv).rgb, L);
  float lM = dot(m.rgb, L);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < 0.02) { gl_FragColor = m; return; }
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float reduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
  float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + reduce);
  dir = clamp(dir * rcp, -8.0, 8.0) * inv;
  vec4 a = 0.5 * (texture2D(uTex, uv + dir * (1.0 / 3.0 - 0.5)) + texture2D(uTex, uv + dir * (2.0 / 3.0 - 0.5)));
  vec4 b = a * 0.5 + 0.25 * (texture2D(uTex, uv - dir * 0.5) + texture2D(uTex, uv + dir * 0.5));
  float lB = dot(b.rgb, L);
  gl_FragColor = (lB < lMin || lB > lMax) ? a : b;
}`;

type M3 = number[][];
const mul = (A: M3, B: M3): M3 => A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
const rx = (a: number): M3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [[1, 0, 0], [0, c, -s], [0, s, c]];
};
const ry = (a: number): M3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
};
const rz = (a: number): M3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
};
// uniformMatrix3fv는 열 우선이다. 행 우선 배열을 그대로 넣으면 전치(= 회전의 역)가 된다.
const colMajor = (M: M3) => [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]];
const rowMajor = (M: M3) => [...M[0], ...M[1], ...M[2]];

/** holo: 홀로그램 5색 (sRGB 0~255). antialias=false면 FXAA 없이 바로 그린다(비교용). */
export function createRibbon(canvas: HTMLCanvasElement, holo: [number, number, number][], antialias = true): Ribbon | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  // 두 프로그램 모두 화면 전체 사각형 하나를 그린다 — 속성 "a"를 0번에 고정해 버퍼 설정을 같이 쓴다
  const link = (frag: WebGLShader | null) => {
    const pr = gl.createProgram();
    if (!vs || !frag || !pr) return null;
    gl.attachShader(pr, vs);
    gl.attachShader(pr, frag);
    gl.bindAttribLocation(pr, 0, "a");
    gl.linkProgram(pr);
    return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
  };
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = link(fs);
  if (!vs || !fs || !prog) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "uTime");
  const uTwist = gl.getUniformLocation(prog, "uTwist");
  const uRot = gl.getUniformLocation(prog, "uRot");
  const uRotInv = gl.getUniformLocation(prog, "uRotInv");
  const uPx = gl.getUniformLocation(prog, "uPx");
  // 팔레트 텍스처: 홀로그램 5색을 고리처럼 이어 64칸에 미리 보간해 둔다. 셰이더 끝에서 감마를 다시 입히므로 선형 RGB.
  const lin = holo.map((c) => c.map((v) => Math.pow(v / 255, 2.2)));
  const PAL = 64;
  const pal = new Uint8Array(PAL * 4);
  for (let i = 0; i < PAL; i++) {
    const h = ((i + 0.5) / PAL) * lin.length;
    const a = Math.floor(h) % lin.length;
    const b = (a + 1) % lin.length;
    const f = h - Math.floor(h);
    for (let k = 0; k < 3; k++) pal[i * 4 + k] = Math.round((lin[a][k] * (1 - f) + lin[b][k] * f) * 255);
    pal[i * 4 + 3] = 255;
  }
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PAL, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pal);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); // 64는 2의 거듭제곱이라 WebGL1에서도 REPEAT 가능
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(prog, "uPal"), 0);
  gl.clearColor(0, 0, 0, 0);

  // FXAA 후처리: 리본을 target 텍스처(1번 유닛)에 그리고, fxaa 프로그램이 그 텍스처를 읽어 화면에 낸다.
  // 만들 수 없으면(드문 경우) 후처리 없이 바로 그린다.
  const fxs = antialias ? compile(gl.FRAGMENT_SHADER, FXAA) : null;
  const fxaa = fxs ? link(fxs) : null;
  const uRes = fxaa ? gl.getUniformLocation(fxaa, "uRes") : null;
  const target = fxaa ? gl.createTexture() : null;
  const fbo = fxaa ? gl.createFramebuffer() : null;
  let useFxaa = !!(fxaa && target && fbo);
  if (useFxaa) {
    gl.useProgram(fxaa);
    gl.uniform1i(gl.getUniformLocation(fxaa as WebGLProgram, "uTex"), 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(prog);
  }
  let allocated = 0;
  const allocTarget = (w: number) => {
    allocated = w;
    if (!useFxaa) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, w, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) useFxaa = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    resize(cssSize, dpr) {
      const w = Math.max(1, Math.round(cssSize * dpr));
      if (canvas.width === w && canvas.height === w && allocated === w) return;
      canvas.width = w;
      canvas.height = w;
      gl.viewport(0, 0, w, w);
      allocTarget(w);
    },
    render({ time, yaw, tilt, sway, kick }) {
      if (lost) return;
      // 긴 축(물체의 y)을 화면의 오른쪽 위 ↔ 왼쪽 아래 대각선(-45°)에 놓고, 기울기와 좌우 회전을 더한다
      const R = mul(mul(ry(yaw), rz(-Math.PI / 4 + sway)), rx(tilt));
      if (useFxaa) gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.useProgram(prog);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uTwist, 1.25 + kick * 0.8, 0.6 * Math.sin(time * 0.45) + kick * 0.6);
      gl.uniformMatrix3fv(uRot, false, colMajor(R));
      gl.uniformMatrix3fv(uRotInv, false, rowMajor(R));
      gl.uniform1f(uPx, (2 * 0.364) / canvas.width);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (useFxaa) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.useProgram(fxaa);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
      gl.deleteTexture(tex);
      if (fxaa) gl.deleteProgram(fxaa);
      if (fxs) gl.deleteShader(fxs);
      if (target) gl.deleteTexture(target);
      if (fbo) gl.deleteFramebuffer(fbo);
    },
  };
}
