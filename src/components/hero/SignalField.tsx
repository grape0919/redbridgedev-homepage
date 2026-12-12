"use client";

import { useEffect, useRef } from "react";

/* 히어로 배경 "신호장(Signal Field)" (2026-12-12, 소유자가 신비로운 AI 무드를 요청)
   두 겹으로 그린다.
   1) 뒤: 초점이 나간 입자(보케)들이 깊이별로 천천히 떠다닌다. 반 해상도 캔버스에 부드러운 원 스프라이트를
      찍고 CSS로 늘려서 번짐을 낸다 — blur 필터·shadowBlur 없음.
   2) 앞: 브랜드 마크(두 노드를 잇는 아치)를 입체 홀로그램 아치교로 — 유리관 아치 + 얇은 상판 + 행어가 천천히 돌고,
      빛 한 점이 아치 발 사이를 건넌다.
   - 색: 입자는 --ion, 코어의 무지개는 --holo-a~e 를 읽는다 (팔레트 = CSS 변수).
   - 히어로가 화면 밖이거나 탭이 숨겨지면 멈춘다. 30fps(휴대폰 24, 저성능 모드 20). 모션 최소화면 한 장만 그린다.
   - 마우스: 입자는 깊이별로 따라오고, 아치는 마우스 쪽으로 기운다. 스크롤: 가까운 입자일수록 빨리 올라가고 코어는 느리게 내려가며 옅어진다. */

type Mote = { x: number; y: number; r: number; a: number; d: number; ph: number; sp: number; amp: number };

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toRgb(ctx: CanvasRenderingContext2D, color: string, fallback: string): [number, number, number] {
  ctx.fillStyle = fallback;
  if (color) ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = v.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]), Number(m[1]), Number(m[2])] : [136, 146, 173];
}

const HOLO_VARS = ["--holo-a", "--holo-b", "--holo-c", "--holo-d", "--holo-e"];
const HOLO_FALLBACK = ["#a9bcff", "#e2b0ff", "#ffb3d4", "#ffd8a8", "#b4f5df"];
const BG_SCALE = 0.5; // 반 해상도 — 늘려 그리면서 자연스럽게 번진다

export default function SignalField() {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const bg = bgRef.current;
    const core = coreRef.current;
    const bctx = bg?.getContext("2d");
    const cctx = core?.getContext("2d");
    if (!root || !bg || !core || !bctx || !cctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const styles = getComputedStyle(root);
    const [mr, mg, mb] = toRgb(bctx, styles.getPropertyValue("--ion").trim(), "#8892ad");
    const holo = HOLO_VARS.map((name, i) => styles.getPropertyValue(name).trim() || HOLO_FALLBACK[i]);

    // 입자 스프라이트 — 한 번만 만든다
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    if (sctx) {
      const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, `rgba(${mr},${mg},${mb},1)`);
      g.addColorStop(0.35, `rgba(${mr},${mg},${mb},0.7)`);
      g.addColorStop(0.7, `rgba(${mr},${mg},${mb},0.22)`);
      g.addColorStop(1, `rgba(${mr},${mg},${mb},0)`);
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 64, 64);
    }

    let W = 0;
    let H = 0;
    let mobile = false;
    let motes: Mote[] = [];
    let coreSize = 0;
    let cdpr = 1;

    const build = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      mobile = W < 768;
      bg.width = Math.max(1, Math.round(W * BG_SCALE));
      bg.height = Math.max(1, Math.round(H * BG_SCALE));
      const rand = mulberry32(11);
      const count = mobile ? 70 : 150; // 참고 무드처럼 촘촘하게 — 스프라이트 한 장을 찍는 것뿐이라 가볍다
      const k = mobile ? 0.8 : 1;
      motes = Array.from({ length: count }, () => {
        const d = rand() < 0.5 ? 0 : rand() < 0.65 ? 1 : 2; // 0 먼 입자 · 1 중간 · 2 가까운(크고 옅은) 입자
        const r = (d === 0 ? 14 + rand() * 30 : d === 1 ? 30 + rand() * 50 : 70 + rand() * 110) * k;
        const a = d === 0 ? 0.22 + rand() * 0.22 : d === 1 ? 0.16 + rand() * 0.14 : 0.08 + rand() * 0.08;
        return { x: rand(), y: rand(), r, a, d, ph: rand() * Math.PI * 2, sp: 0.12 + rand() * 0.24, amp: 0.03 + rand() * 0.06 }; // 소유자 요청(2026-12-12): 더 빠르고 넓게
      });
      coreSize = core.clientWidth;
      cdpr = Math.min(window.devicePixelRatio || 1, 1.5);
      core.width = Math.max(1, Math.round(coreSize * cdpr));
      core.height = core.width;
    };

    // 포인터(부드럽게 따라감)와 스크롤
    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };

    const drawBg = (t: number, sy: number) => {
      bctx.setTransform(BG_SCALE, 0, 0, BG_SCALE, 0, 0);
      bctx.clearRect(0, 0, W, H);
      for (const m of motes) {
        const depth = 0.4 + m.d * 0.5;
        const x = (m.x + Math.sin(t * m.sp + m.ph) * m.amp) * W + mx * 60 * depth;
        const y = (m.y + Math.cos(t * m.sp * 0.8 + m.ph * 1.3) * m.amp * 0.8) * H + my * 42 * depth - sy * 0.12 * depth;
        bctx.globalAlpha = m.a * (0.75 + 0.25 * Math.sin(t * 0.6 + m.ph));
        bctx.drawImage(sprite, x - m.r, y - m.r, m.r * 2, m.r * 2);
      }
      bctx.globalAlpha = 1;
    };

    // 코어 = 브랜드 마크(두 노드를 잇는 아치)를 입체 홀로그램 아치교로 (2026-12-12).
    // - 처음엔 어두운 액체 덩어리였는데 소유자가 참고 사이트를 따라 한 것 같다고 해서 우리 로고의 아치로 바꿨다.
    // - 아치 + 양 끝의 큰 구슬은 형태가 민망하게 읽힌다는 피드백 → 구슬을 없애고, 낮고 넓은 아치 아래에
    //   얇은 상판과 세로 행어를 더해 "아주 약간" 다리로 읽히게 했다. 예전 와이어프레임 다리·모핑으로 돌아가지 말 것.
    // 3D 좌표(X 가로, Y 아래, Z 안쪽)를 천천히 회전시켜 원근 투영한다. 아치는 유리관(가장자리 박막 무지개, 속은 어둡게,
    // 굵기가 숨 쉬듯 일렁임), 상판은 무지개 테두리의 얇은 판. 빛 한 점이 아치를 따라 한쪽 발에서 다른 쪽으로 건너가고,
    // 도착하면 그 발이 반짝인다 — "업무와 AI를 잇는다".
    const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const DARK = (a: number) => `rgba(4,5,9,${a})`;

    const drawCore = (t: number) => {
      const s = coreSize;
      if (!s) return;
      cctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
      cctx.clearRect(0, 0, s, s);

      const cx = s / 2;
      const cy = s * 0.5;
      const A = s * 0.36; // 아치 반쪽 너비
      const Hh = s * 0.3; // 아치 높이
      const base = s * 0.13; // 상판(아치 발)의 높이 — 중심보다 아래
      const L = A * 1.12; // 상판 반쪽 길이 — 아치 발보다 조금 더 뻗는다
      const D = s * 0.05; // 상판 반쪽 폭(깊이)

      // 천천히 도는 회전 + 마우스 쪽으로 기울기
      const yaw = Math.max(-1.15, Math.min(1.15, 0.85 * Math.sin(t * 0.42) + mx * 0.8)); // ±66° 이상 돌면 옆면(선)이 된다
      const pitch = 0.22 + 0.16 * Math.sin(t * 0.55) + my * 0.4;
      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const f = s * 1.8;
      const project = (X: number, Y: number, Z = 0): [number, number, number] => {
        const x1 = X * cyw + Z * syw;
        const z1 = -X * syw + Z * cyw;
        const y2 = Y * cp - z1 * sp;
        const z2 = Y * sp + z1 * cp;
        const k = f / (f + z2);
        return [cx + x1 * k, cy + y2 * k, k];
      };
      const archY = (u: number) => base - 4 * Hh * u * (1 - u);
      const archAt = (u: number) => project((2 * u - 1) * A, archY(u));

      // 박막 무지개 — 원뿔 그라데이션이 천천히 돈다
      let film: CanvasGradient;
      if (typeof cctx.createConicGradient === "function") {
        film = cctx.createConicGradient(t * 0.45, cx, cy);
        const stops = [...holo, holo[0]];
        stops.forEach((c, i) => film.addColorStop(i / (stops.length - 1), c));
      } else {
        film = cctx.createLinearGradient(0, 0, s, s);
        holo.forEach((c, i) => film.addColorStop(i / (holo.length - 1), c));
      }
      // 무지개 선을 번짐 몇 겹 + 선명한 한 줄로 긋는다
      const glowStroke = (path: Path2D, layers: number[][]) => {
        cctx.strokeStyle = film;
        for (const [lineWidth, alpha] of layers) {
          cctx.globalAlpha = alpha;
          cctx.lineWidth = lineWidth;
          cctx.stroke(path);
        }
        cctx.globalAlpha = 1;
      };
      const line = (pts: [number, number, number][], close = false) => {
        const path = new Path2D();
        pts.forEach(([x, y], i) => (i === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
        if (close) path.closePath();
        return path;
      };

      // 빛 한 점의 위치 — 왕복하며 아치 발 사이를 건넌다
      const cycle = t * 0.4;
      const ph = cycle % 1;
      const forward = Math.floor(cycle) % 2 === 0;
      const e = ph < 0.1 ? 0 : ph > 0.9 ? 1 : easeInOut((ph - 0.1) / 0.8);
      const pu = forward ? e : 1 - e;
      // 도착 직후 받는 쪽 발이 반짝인다
      const arrive = ph > 0.88 ? Math.max(0, 1 - Math.abs(ph - 0.93) / 0.07) : 0;
      const flash = [forward ? 0 : arrive, forward ? arrive : 0];

      // 1) 상판 — 얇은 판. 면은 어둡게, 먼 쪽 테두리를 먼저 그린다 (가까운 쪽은 아치 뒤에 덧그린다)
      const farL = project(-L, base, D);
      const farR = project(L, base, D);
      const nearL = project(-L, base, -D);
      const nearR = project(L, base, -D);
      const plate = line([farL, farR, nearR, nearL], true);
      cctx.fillStyle = DARK(0.82);
      cctx.fill(plate);
      cctx.globalAlpha = 0.08;
      cctx.fillStyle = film;
      cctx.fill(plate);
      cctx.globalAlpha = 1;
      glowStroke(line([farL, farR]), [
        [8, 0.04],
        [3, 0.14],
        [1, 0.55],
      ]);

      // 2) 행어 — 아치에서 상판 가운데 선으로 내려오는 가는 세로 케이블
      const hangers = new Path2D();
      for (let i = 1; i < 12; i++) {
        const u = i / 12;
        const [ax, ay] = archAt(u);
        const [dx, dy] = project((2 * u - 1) * A, base);
        hangers.moveTo(ax, ay);
        hangers.lineTo(dx, dy);
      }
      glowStroke(hangers, [
        [3, 0.08],
        [1, 0.42],
      ]);

      // 3) 아치 유리관 — 중심선 샘플 + 화면상의 법선 + 숨 쉬는 굵기
      const N = 96;
      const px = new Float32Array(N + 1);
      const py = new Float32Array(N + 1);
      const pw = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const [x, y, k] = archAt(u);
        px[i] = x;
        py[i] = y;
        pw[i] = s * 0.048 * k * (1 + 0.16 * Math.sin(u * 7 + t * 1.8) + 0.08 * Math.sin(u * 15 - t * 1.3));
      }
      const nx = new Float32Array(N + 1);
      const ny = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(N, i + 1);
        const tx = px[b] - px[a];
        const ty = py[b] - py[a];
        const len = Math.hypot(tx, ty) || 1;
        nx[i] = -ty / len;
        ny[i] = tx / len;
      }
      // 굵기 비율 scale의 띠 다각형
      const band = (scale: number, shift = 0) => {
        const path = new Path2D();
        for (let i = 0; i <= N; i++) {
          const h = (pw[i] * scale) / 2;
          const o = pw[i] * shift;
          const x = px[i] + nx[i] * (h + o);
          const y = py[i] + ny[i] * (h + o);
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
        for (let i = N; i >= 0; i--) {
          const h = (pw[i] * scale) / 2;
          const o = pw[i] * shift;
          path.lineTo(px[i] - nx[i] * (h - o), py[i] - ny[i] * (h - o));
        }
        path.closePath();
        return path;
      };
      const outer = band(1);
      glowStroke(outer, [
        [18, 0.04],
        [11, 0.07],
        [6, 0.13],
      ]);
      cctx.fillStyle = film;
      cctx.fill(outer);
      // 속은 어둡게 — 폭을 줄여 가며 겹쳐 가장자리만 무지개가 남게 한다
      for (const [scale, alpha] of [
        [0.8, 0.5],
        [0.62, 0.85],
        [0.44, 1],
      ]) {
        cctx.fillStyle = DARK(alpha);
        cctx.fill(band(scale));
      }
      // 유리 반사광 — 바깥쪽 가장자리를 따라 가는 흰 선
      cctx.strokeStyle = "rgba(255,255,255,0.22)";
      cctx.lineWidth = 1.1;
      cctx.stroke(band(0.08, 0.26));
      glowStroke(outer, [
        [3, 0.35],
        [1.3, 0.95],
      ]);

      // 4) 상판의 가까운 쪽 테두리와 양옆 — 아치 발 앞을 지나간다
      glowStroke(line([farL, nearL, nearR, farR]), [
        [10, 0.05],
        [4, 0.16],
        [1.3, 0.95],
      ]);

      // 5) 아치 발 — 작은 빛점(로고의 두 노드). 신호를 받으면 커지며 반짝인다
      for (const side of [0, 1]) {
        const [x, y, k] = archAt(side);
        const boost = flash[side];
        for (const [rad, alpha] of [
          [14 + boost * 10, 0.05 + boost * 0.1],
          [7 + boost * 4, 0.14 + boost * 0.22],
          [3.2, 0.6 + boost * 0.4],
          [1.8, 1],
        ]) {
          cctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
          cctx.beginPath();
          cctx.arc(x, y, rad * k, 0, Math.PI * 2);
          cctx.fill();
        }
      }

      // 6) 건너가는 빛 — 꼬리를 끌며 이동 (겹친 원으로 번짐, blur 없음)
      if (ph > 0.06 && ph < 0.94) {
        const dir = forward ? 1 : -1;
        for (let j = 10; j >= 1; j--) {
          const [x, y, k] = archAt(Math.min(1, Math.max(0, pu - dir * j * 0.012)));
          cctx.fillStyle = `rgba(255,255,255,${(0.45 * (1 - j / 11)).toFixed(3)})`;
          cctx.beginPath();
          cctx.arc(x, y, 1.8 * k, 0, Math.PI * 2);
          cctx.fill();
        }
        const [hx, hy, hk] = archAt(pu);
        for (const [rad, alpha] of [
          [16, 0.05],
          [9, 0.12],
          [4.5, 0.45],
          [2.2, 1],
        ]) {
          cctx.fillStyle = `rgba(255,255,255,${alpha})`;
          cctx.beginPath();
          cctx.arc(hx, hy, rad * hk, 0, Math.PI * 2);
          cctx.fill();
        }
      }
    };

    const frame = (t: number) => {
      const sy = window.scrollY;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      drawBg(t, sy);
      drawCore(t);
      const p = Math.min(Math.max(sy / (H || 1), 0), 1);
      // 제자리 주변을 크게 맴돈다(리사주 궤도) + 마우스 쪽으로 이동
      const ox = Math.sin(t * 0.5) * W * 0.035 + mx * 40;
      const oy = Math.cos(t * 0.37) * H * 0.03 + my * 30 + sy * 0.3;
      core.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) rotate(${(Math.sin(t * 0.3) * 4).toFixed(2)}deg) scale(${(1 - p * 0.12).toFixed(4)})`;
      core.style.opacity = String((mobile ? 0.5 : 1) * (1 - p * 0.6)); // 휴대폰은 글 뒤에 깔리므로 조금 옅게
    };

    build();
    if (reduced) {
      frame(8);
      const ro = new ResizeObserver(() => {
        build();
        frame(8);
      });
      ro.observe(root);
      return () => ro.disconnect();
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(root);

    let rafId = 0;
    let last = 0;
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const fps = document.documentElement.dataset.perf === "low" ? 20 : mobile ? 24 : 30;
      if (now - last < 1000 / fps - 1) return;
      last = now;
      frame(now / 1000);
    };
    rafId = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => build());
    ro.observe(root);
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 [--core-size:min(112vw,560px)] [--core-x:50%] [--core-y:36%] md:[--core-size:min(46vw,78vh,680px)] md:[--core-x:72%] md:[--core-y:48%]"
    >
      <canvas ref={bgRef} className="absolute inset-0 h-full w-full" />
      <canvas
        ref={coreRef}
        className="core-intro absolute left-[var(--core-x)] top-[var(--core-y)] h-[var(--core-size)] w-[var(--core-size)] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
