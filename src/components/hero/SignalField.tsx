"use client";

import { useEffect, useRef } from "react";

/* 히어로 배경 "신호장(Signal Field)" (2026-12-12, 소유자가 신비로운 AI 무드를 요청)
   두 겹으로 그린다.
   1) 뒤: 초점이 나간 입자(보케)들이 깊이별로 천천히 떠다닌다. 반 해상도 캔버스에 부드러운 원 스프라이트를
      찍고 CSS로 늘려서 번짐을 낸다 — blur 필터·shadowBlur 없음.
   2) 앞: 무지갯빛(홀로그램) 테두리의 액체 코어. 어두운 속 + 박막처럼 도는 무지개 테두리가 숨 쉬듯 모양을 바꾼다.
   - 색: 입자는 --ion, 코어의 무지개는 --holo-a~e 를 읽는다 (팔레트 = CSS 변수).
   - 히어로가 화면 밖이거나 탭이 숨겨지면 멈춘다. 30fps(휴대폰 24, 저성능 모드 20). 모션 최소화면 한 장만 그린다.
   - 마우스: 입자는 깊이별로, 코어는 조금 더 크게 따라온다. 스크롤: 가까운 입자일수록 빨리 올라가고 코어는 느리게 내려가며 옅어진다. */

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
        return { x: rand(), y: rand(), r, a, d, ph: rand() * Math.PI * 2, sp: 0.05 + rand() * 0.12, amp: 0.01 + rand() * 0.03 };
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
        const x = (m.x + Math.sin(t * m.sp + m.ph) * m.amp) * W + mx * 28 * depth;
        const y = (m.y + Math.cos(t * m.sp * 0.8 + m.ph * 1.3) * m.amp * 0.8) * H + my * 20 * depth - sy * 0.12 * depth;
        bctx.globalAlpha = m.a * (0.75 + 0.25 * Math.sin(t * 0.6 + m.ph));
        bctx.drawImage(sprite, x - m.r, y - m.r, m.r * 2, m.r * 2);
      }
      bctx.globalAlpha = 1;
    };

    const drawCore = (t: number) => {
      const s = coreSize;
      if (!s) return;
      cctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
      cctx.clearRect(0, 0, s, s);
      const cx = s / 2;
      const cy = s / 2;
      const rx = s * 0.34;
      const ry = s * 0.44;

      // 숨 쉬는 윤곽 — 주파수가 다른 사인 몇 개를 겹쳐 액체처럼 일렁인다
      const path = new Path2D();
      const N = 160;
      for (let i = 0; i <= N; i++) {
        const th = (i / N) * Math.PI * 2;
        const n =
          1 +
          0.055 * Math.sin(3 * th + t * 0.6) +
          0.035 * Math.sin(5 * th - t * 0.9 + 1.3) +
          0.022 * Math.sin(8 * th + t * 1.25 + 2.1) +
          0.02 * Math.sin(2 * th - t * 0.35);
        const x = cx + Math.cos(th) * rx * n;
        const y = cy + Math.sin(th) * ry * n;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();

      // 박막 무지개 — 원뿔 그라데이션이 천천히 돈다
      let film: CanvasGradient;
      if (typeof cctx.createConicGradient === "function") {
        film = cctx.createConicGradient(t * 0.22, cx, cy);
        const stops = [...holo, holo[0]];
        stops.forEach((c, i) => film.addColorStop(i / (stops.length - 1), c));
      } else {
        film = cctx.createLinearGradient(0, 0, s, s);
        holo.forEach((c, i) => film.addColorStop(i / (holo.length - 1), c));
      }

      cctx.save();
      cctx.clip(path);
      cctx.fillStyle = film;
      cctx.fillRect(0, 0, s, s);
      // 어두운 속 — 가장자리에만 무지개가 남는다
      cctx.translate(cx, cy);
      cctx.scale(1, ry / rx);
      const shade = cctx.createRadialGradient(-rx * 0.1, -rx * 0.08, 0, 0, 0, rx * 1.06);
      shade.addColorStop(0, "rgba(3,4,8,1)");
      shade.addColorStop(0.7, "rgba(4,5,9,0.97)");
      shade.addColorStop(0.9, "rgba(4,5,9,0.5)");
      shade.addColorStop(1, "rgba(4,5,9,0)");
      cctx.fillStyle = shade;
      cctx.fillRect(-rx * 1.2, -rx * 1.2, rx * 2.4, rx * 2.4);
      // 왼쪽 위의 은은한 반사광
      cctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
      const spec = cctx.createRadialGradient(cx - rx * 0.5, cy - ry * 0.55, 0, cx - rx * 0.5, cy - ry * 0.55, rx * 0.55);
      spec.addColorStop(0, "rgba(255,255,255,0.16)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      cctx.fillStyle = spec;
      cctx.fillRect(0, 0, s, s);
      cctx.restore();

      // 테두리 — 굵고 옅은 선부터 가늘고 선명한 선까지 겹친다 (blur 없음)
      cctx.strokeStyle = film;
      // 한 겹을 넓고 균일하게 그으면 바깥에 띠가 생기므로, 폭을 줄여 가며 여러 겹으로 부드럽게 퍼지게 한다
      for (const [lineWidth, alpha] of [
        [18, 0.04],
        [11, 0.07],
        [6, 0.14],
        [3, 0.38],
        [1.4, 0.95],
      ]) {
        cctx.globalAlpha = alpha;
        cctx.lineWidth = lineWidth;
        cctx.stroke(path);
      }
      cctx.globalAlpha = 1;
    };

    const frame = (t: number) => {
      const sy = window.scrollY;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      drawBg(t, sy);
      drawCore(t);
      const p = Math.min(Math.max(sy / (H || 1), 0), 1);
      core.style.transform = `translate3d(${(mx * 36).toFixed(1)}px, ${(my * 26 + sy * 0.3).toFixed(1)}px, 0) scale(${(1 - p * 0.12).toFixed(4)})`;
      core.style.opacity = String((mobile ? 0.8 : 1) * (1 - p * 0.6)); // 휴대폰은 글 뒤에 깔리므로 조금 옅게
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
