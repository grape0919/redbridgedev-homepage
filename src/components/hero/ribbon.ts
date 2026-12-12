/* 히어로 코어 "꼬인 리본" (2026-12-12, 소유자가 시안 A 유리 막대 / B 꼬인 리본 / C 크리스털 막대 중 B를 골랐다)
   - 오른쪽 위 → 왼쪽 아래 대각선으로 놓인 얇은 띠가 길이 방향으로 꼬여 있고, 꼬임이 천천히 풀렸다 감긴다.
   - 색: 보는 각도(표면 법선 · 시선)와 반사 방향으로 홀로그램 5색(--holo-a~e) 중 어디를 볼지 정한다 → 물체가 기울면 색이 흐른다.
     바탕은 검은 크롬처럼 어둡게 두고, 조명 반사와 비스듬한 가장자리에만 색이 올라온다 (무지개 띠를 칠해서 돌리던 방식은 촌스럽다는 피드백).
   - 형태 출렁임은 아주 작게(띠 두께 방향 ±0.02). "너무 일그러진다"는 피드백 때문 — 액체 느낌은 꼬임과 색의 결이 흐르는 것으로 낸다.
   - 그리는 방식: 삼각형 모델(약 5,600개 꼭짓점) + WebGL. three.js 같은 라이브러리 없음.
     처음엔 픽셀마다 광선을 쏘는 레이마칭이었는데, 해상도에 비례해 무겁고(끊김) 경계가 계단처럼 깨져서(FXAA를 거쳐도 얇은 반사선이 남음)
     모델 방식으로 바꿨다(소유자 승인, 2026-12-12). 꼬임·출렁임과 표면 방향(법선)은 매 프레임 CPU에서 계산해 올린다.
     경계는 브라우저의 MSAA가 처리하고, 얇은 하이라이트가 점선처럼 깨지는 것은 픽셀 사이 반사 방향 변화량(fwidth)만큼 하이라이트를 넓혀 막는다.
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

// 카메라: (0, 0, 3.4)에서 -z를 본다. 시야각 40°(tan 20° = 0.364). 깊이 범위 1 ~ 6.
const VERT = `
attribute vec3 aPos;  // 물체 공간 위치(꼬임 적용 후)
attribute vec3 aNor;  // 물체 공간 법선
uniform mat3 uRot;    // 물체 → 화면 공간 회전
varying vec3 vWorld;
varying vec3 vNor;
varying vec3 vLocal;
void main() {
  vec3 w = uRot * aPos;
  vWorld = w;
  vNor = uRot * aNor;
  vLocal = aPos;
  vec3 c = w - vec3(0.0, 0.0, 3.4);
  gl_Position = vec4(c.x / 0.364, c.y / 0.364, -1.4 * c.z - 2.4, -c.z);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uTime;
uniform sampler2D uPal; // 홀로그램 5색을 고리로 이은 64px 팔레트(선형 RGB) — 픽셀마다 5색을 보간하는 대신 한 번 읽는다
varying vec3 vWorld;
varying vec3 vNor;
varying vec3 vLocal;

// x가 inner 안이면 1, outer 밖이면 0으로 떨어지는 띠
float band(float x, float inner, float outer) { return 1.0 - smoothstep(inner, outer, x); }

// h(0~1, 반복)에 해당하는 홀로그램 색 — 팔레트 텍스처가 REPEAT라 fract가 필요 없다
vec3 holo(float h) { return texture2D(uPal, vec2(h, 0.5)).rgb; }

// 가짜 스튜디오 조명 — 대부분 어둡고, 길쭉한 소프트박스 하나와 가는 스트립 몇 개만 밝다 (검은 크롬에 비치는 조명).
// aa: 픽셀 하나 사이에 반사 방향이 바뀌는 양. 리본이 옆으로 선 얇은 가장자리처럼 이 값이 크면 스트립을 그만큼 넓히고
// 같은 비율로 어둡게 해, 픽셀보다 가는 선이 점선처럼 깨지는 대신 부드럽게 번지게 한다.
float env(vec3 r, float aa) {
  float key = band(abs(r.x + 0.42), 0.12, 0.30 + aa) * smoothstep(0.05, 0.35, r.y) * band(r.y, 0.85, 0.98) * smoothstep(-0.1, 0.3, r.z);
  float w1 = 0.11 + aa;
  float strip1 = band(abs(r.x - 0.62), 0.0, w1) * (0.11 / w1) * smoothstep(-0.3, 0.4, r.z);
  float w2 = 0.08 + aa;
  float strip2 = band(abs(r.y + 0.18), 0.0, w2) * (0.08 / w2) * smoothstep(0.0, 0.6, r.z) * 0.5;
  float horizon = band(abs(r.y), 0.0, 0.3) * 0.05;
  float amb = 0.018 + 0.03 * (r.y * 0.5 + 0.5);
  return key * 1.5 + strip1 * 0.9 + strip2 + horizon + amb;
}

void main() {
  vec3 n = normalize(vNor);
  vec3 v = normalize(vec3(0.0, 0.0, 3.4) - vWorld);
  if (dot(n, v) < 0.0) n = -n; // 실루엣 근처에서 보간된 법선이 뒤를 향하는 경우
  vec3 r = reflect(-v, n);
#ifdef USE_DERIV
  float aa = length(fwidth(r)) * 0.75;
#else
  float aa = 0.0;
#endif
  float cosI = clamp(dot(n, v), 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - cosI, 5.0);
  // 어떤 색이 보일지는 보는 각도와 반사 방향이 정한다. 물체에 붙은 느린 결을 더해 색이 액체처럼 번진다
  vec3 pL = vLocal;
  float h = (1.0 - cosI) * 1.1 + r.y * 0.22 + r.x * 0.12
          + 0.16 * sin(pL.y * 1.6 + uTime * 0.22) + 0.07 * sin((pL.x + pL.z) * 3.0 - uTime * 0.17);
  vec3 iri = holo(h);
  // 무채색 크롬 반사에 홀로그램 색을 입힌다 — 정면은 옅게, 비스듬한 가장자리일수록 진하게
  vec3 tint = mix(vec3(1.0), iri * 1.15, 0.55 + 0.4 * (1.0 - cosI));
  vec3 col = vec3(0.012, 0.013, 0.018);
  col += iri * 0.035;
  col += tint * env(r, aa) * (0.35 + 0.65 * F) * 1.35;
  col += iri * pow(1.0 - cosI, 3.0) * 0.26;
  // 반짝이는 점 하이라이트도 같은 이유로 aa가 크면 넓고 어둡게
  col += vec3(pow(max(dot(r, vec3(-0.42, 0.62, 0.66)), 0.0), 90.0 / (1.0 + aa * 30.0))) * 0.6 / (1.0 + aa * 4.0);
  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

// ── 리본 모델 ─────────────────────────────────────────────
// 단면: 납작한 알약(평평한 두 면 + 반지름 R0의 반원 두 개)을 둘레를 따라 PROF개 점으로.
// 길이: 몸통 링 BODY개 + 양 끝 둥근 마감 링 CAP개씩. 끝으로 갈수록 반원 반지름이 0으로 줄어 모델이 닫힌다.
// 크기는 레이마칭 때의 둥근 상자(반 폭 w, 반 두께 0.032, 반 길이 1.15, 모서리 0.03)와 같다.
const R0 = 0.03; // 둥근 가장자리 반지름 ≈ 띠 두께의 절반
const CORE = 1.12; // 몸통 반 길이 — 여기에 R0만큼 둥근 마감이 붙어 전체 반 길이 1.15
const FLAT = 8; // 평평한 면 하나에 놓는 점 수
const ARC = 8; // 반원 하나에 놓는 점 수
const PROF = (FLAT + ARC) * 2;
const BODY = 160;
const CAP = 6;
const RINGS = BODY + CAP * 2;
const VCOUNT = RINGS * PROF;

const ringY = new Float32Array(RINGS);
const ringRho = new Float32Array(RINGS);
{
  let i = 0;
  for (let j = CAP; j >= 1; j--) {
    const phi = (j / CAP) * (Math.PI / 2);
    ringY[i] = -(CORE + R0 * Math.sin(phi));
    ringRho[i++] = R0 * Math.cos(phi);
  }
  for (let j = 0; j < BODY; j++) {
    ringY[i] = -CORE + (2 * CORE * j) / (BODY - 1);
    ringRho[i++] = R0;
  }
  for (let j = 1; j <= CAP; j++) {
    const phi = (j / CAP) * (Math.PI / 2);
    ringY[i] = CORE + R0 * Math.sin(phi);
    ringRho[i++] = R0 * Math.cos(phi);
  }
}

// 단면 둘레의 점. kind 0 윗면(x 비율 1 → -1), 1 왼쪽 반원, 2 아랫면(-1 → 1), 3 오른쪽 반원. 반원은 (cos, sin).
const profKind = new Uint8Array(PROF);
const profA = new Float32Array(PROF);
const profB = new Float32Array(PROF);
for (let k = 0; k < PROF; k++) {
  let q = k;
  if (q < FLAT) {
    profA[k] = 1 - (2 * q) / FLAT;
  } else if ((q -= FLAT) < ARC) {
    profKind[k] = 1;
    const th = Math.PI / 2 + (Math.PI * q) / ARC;
    profA[k] = Math.cos(th);
    profB[k] = Math.sin(th);
  } else if ((q -= ARC) < FLAT) {
    profKind[k] = 2;
    profA[k] = -1 + (2 * q) / FLAT;
  } else {
    q -= FLAT;
    profKind[k] = 3;
    const th = -Math.PI / 2 + (Math.PI * q) / ARC;
    profA[k] = Math.cos(th);
    profB[k] = Math.sin(th);
  }
}

// 이웃한 두 링 사이를 사각형(삼각형 2개)으로 잇는다
const INDICES = new Uint16Array((RINGS - 1) * PROF * 6);
{
  let o = 0;
  for (let i = 0; i < RINGS - 1; i++) {
    for (let k = 0; k < PROF; k++) {
      const k1 = (k + 1) % PROF;
      const a = i * PROF + k;
      const b = i * PROF + k1;
      const c = (i + 1) * PROF + k1;
      const d = (i + 1) * PROF + k;
      INDICES[o++] = a;
      INDICES[o++] = b;
      INDICES[o++] = c;
      INDICES[o++] = a;
      INDICES[o++] = c;
      INDICES[o++] = d;
    }
  }
}

// 현재 꼬임으로 위치를 만들고, 격자 이웃의 차이로 법선을 구해 out에 [x y z nx ny nz] 순서로 채운다.
// 꼬임 방향과 출렁임은 레이마칭 때의 거리 함수를 그대로 뒤집은 것이다.
function buildRibbon(out: Float32Array, pos: Float32Array, twistRate: number, phase: number, time: number) {
  for (let i = 0; i < RINGS; i++) {
    const y = ringY[i];
    const rho = ringRho[i];
    const e = Math.min(Math.abs(y) / 1.2, 1);
    const a = 0.3 * (1 - 0.35 * e * e) - R0; // 폭은 양 끝으로 갈수록 좁아진다
    const ang = y * twistRate + phase;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const wave = 0.02 * Math.sin(y * 3 + time);
    for (let k = 0; k < PROF; k++) {
      const kind = profKind[k];
      let x: number;
      let z: number;
      if (kind === 0) {
        x = a * profA[k];
        z = rho;
      } else if (kind === 2) {
        x = a * profA[k];
        z = -rho;
      } else {
        x = (kind === 1 ? -a : a) + rho * profA[k];
        z = rho * profB[k];
      }
      z -= wave;
      const p = (i * PROF + k) * 3;
      pos[p] = c * x - s * z;
      pos[p + 1] = y;
      pos[p + 2] = s * x + c * z;
    }
  }
  for (let i = 0; i < RINGS; i++) {
    const i0 = i > 0 ? i - 1 : i;
    const i1 = i < RINGS - 1 ? i + 1 : i;
    for (let k = 0; k < PROF; k++) {
      const p = (i * PROF + k) * 3;
      const kp = (i * PROF + ((k + 1) % PROF)) * 3;
      const km = (i * PROF + ((k + PROF - 1) % PROF)) * 3;
      const vp = (i1 * PROF + k) * 3;
      const vm = (i0 * PROF + k) * 3;
      const ux = pos[kp] - pos[km];
      const uy = pos[kp + 1] - pos[km + 1];
      const uz = pos[kp + 2] - pos[km + 2];
      const vx = pos[vp] - pos[vm];
      const vy = pos[vp + 1] - pos[vm + 1];
      const vz = pos[vp + 2] - pos[vm + 2];
      // 법선 = 길이 방향 × 둘레 방향 (바깥을 향한다)
      let nx = vy * uz - vz * uy;
      let ny = vz * ux - vx * uz;
      let nz = vx * uy - vy * ux;
      let len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len < 1e-9) {
        // 끝에서 한 점으로 모인 곳 — 길이 방향 바깥을 향하게
        nx = 0;
        ny = ringY[i] > 0 ? 1 : -1;
        nz = 0;
        len = 1;
      }
      const o = (i * PROF + k) * 6;
      out[o] = pos[p];
      out[o + 1] = pos[p + 1];
      out[o + 2] = pos[p + 2];
      out[o + 3] = nx / len;
      out[o + 4] = ny / len;
      out[o + 5] = nz / len;
    }
  }
}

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
// uniformMatrix3fv는 열 우선이다
const colMajor = (M: M3) => [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]];

/** holo: 홀로그램 5색 (sRGB 0~255) */
export function createRibbon(canvas: HTMLCanvasElement, holo: [number, number, number][]): Ribbon | null {
  // antialias: true → 브라우저가 MSAA로 윤곽과 리본이 자기 자신을 가리는 경계를 부드럽게 한다
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false });
  if (!gl) return null;

  // 얇은 하이라이트를 넓히는 데 fwidth가 필요하다 — 확장이 없으면 그 처리만 빼고 그린다
  const deriv = !!gl.getExtension("OES_standard_derivatives");
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, (deriv ? "#extension GL_OES_standard_derivatives : enable\n#define USE_DERIV 1\n" : "") + FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.bindAttribLocation(prog, 1, "aNor");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const verts = new Float32Array(VCOUNT * 6);
  const scratch = new Float32Array(VCOUNT * 3);
  const vbuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
  gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const ibuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, INDICES, gl.STATIC_DRAW);

  const uTime = gl.getUniformLocation(prog, "uTime");
  const uRot = gl.getUniformLocation(prog, "uRot");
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
  gl.enable(gl.DEPTH_TEST); // 꼬인 리본이 자기 자신을 가린다
  gl.clearColor(0, 0, 0, 0);

  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    resize(cssSize, dpr) {
      const w = Math.max(1, Math.round(cssSize * dpr));
      if (canvas.width === w && canvas.height === w) return;
      canvas.width = w;
      canvas.height = w;
      gl.viewport(0, 0, w, w);
    },
    render({ time, yaw, tilt, sway, kick }) {
      if (lost) return;
      buildRibbon(verts, scratch, 1.25 + kick * 0.8, 0.6 * Math.sin(time * 0.45) + kick * 0.6, time);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
      // 긴 축(물체의 y)을 화면의 오른쪽 위 ↔ 왼쪽 아래 대각선(-45°)에 놓고, 기울기와 좌우 회전을 더한다
      const R = mul(mul(ry(yaw), rz(-Math.PI / 4 + sway)), rx(tilt));
      gl.uniform1f(uTime, time);
      gl.uniformMatrix3fv(uRot, false, colMajor(R));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, INDICES.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(vbuf);
      gl.deleteBuffer(ibuf);
      gl.deleteTexture(tex);
    },
  };
}
