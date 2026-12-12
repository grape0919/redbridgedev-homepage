"use client";

import { useEffect, useRef } from "react";
import { createRibbon } from "./ribbon";

/* 히어로 배경 "신호장(Signal Field)" (2026-12-12, 소유자가 신비로운 AI 무드를 요청)
   두 겹으로 그린다.
   1) 뒤: 초점이 나간 입자(보케)들이 깊이별로 천천히 떠다닌다. 반 해상도 캔버스에 부드러운 원 스프라이트를
      찍고 CSS로 늘려서 번짐을 낸다 — blur 필터·shadowBlur 없음.
   2) 앞: 대각선으로 놓인 홀로그램 "꼬인 리본"(ribbon.ts, WebGL). 보는 각도에 따라 색이 흐른다.
      WebGL을 못 쓰면 리본 없이 입자만 보인다.
   - 색: 입자는 --ion, 리본은 --holo-a~e 를 읽는다 (팔레트 = CSS 변수).
   - 히어로가 화면 밖이거나 탭이 숨겨지면 멈춘다. 데스크톱은 화면 주사율 그대로, 휴대폰·저성능 모드는 30fps.
     프레임이 밀리면 리본 해상도를 자동으로 낮춘다(동적 해상도). 모션 최소화면 한 장만 그린다.
   - 마우스(소유자 요청: "마우스를 따라 같이 움직이면"): 입자는 깊이별로, 리본은 커서 쪽으로 따라와 기울고,
     마우스를 빨리 움직이면 꼬임이 더 감겼다가 천천히 풀린다. 스크롤: 가까운 입자일수록 빨리 올라가고, 리본은 페이지와 같이 올라가며 옅어진다(따라오지 않게). */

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
    if (!root || !bg || !core || !bctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const styles = getComputedStyle(root);
    const [mr, mg, mb] = toRgb(bctx, styles.getPropertyValue("--ion").trim(), "#8892ad");
    const holo = HOLO_VARS.map((name, i) => toRgb(bctx, styles.getPropertyValue(name).trim(), HOLO_FALLBACK[i]));
    const ribbon = createRibbon(core, holo);
    if (!ribbon) core.style.display = "none";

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
    // 리본 해상도: 화면 밀도를 1.5~2배 사이로 맞춘다(1배 화면도 1.5배로 그려 줄이면 윤곽이 한 번 더 부드러워진다), 저성능 모드 1배.
    // 삼각형 모델이라 해상도를 올려도 리본이 덮는 픽셀만 칠해 부담이 작다.
    // 여기에 동적 해상도(resScale)를 곱한다: 프레임이 밀리면 리본 해상도를 한 단계씩 낮춘다.
    let resScale = 1;
    const isLow = () => document.documentElement.dataset.perf === "low";
    const coreDpr = () => (isLow() ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2)) * resScale;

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
      ribbon?.resize(coreSize, coreDpr());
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

    // 마우스를 빨리 움직일수록 커지는 추가 꼬임 — 천천히 풀린다(관성)
    let pmx = 0;
    let kick = 0;

    // dt(초)를 받아 시간 기준으로 부드럽게 따라간다 — 프레임 간격이 흔들려도 움직임 속도가 같다
    const frame = (t: number, dt: number) => {
      const sy = window.scrollY;
      const follow = 1 - Math.exp(-dt * 5);
      mx += (tx - mx) * follow;
      my += (ty - my) * follow;
      kick = Math.max(-1.2, Math.min(1.2, (kick + (mx - pmx) * 4) * Math.exp(-dt * 2.2)));
      pmx = mx;
      drawBg(t, sy);
      if (ribbon) {
        ribbon.resize(coreSize, coreDpr()); // 저성능 모드가 중간에 켜질 수 있다 — 크기가 같으면 아무것도 안 한다
        ribbon.render({
          time: t,
          yaw: 0.45 * Math.sin(t * 0.33) + mx * 1.3, // 커서 쪽으로 돌아 보는 각도(=색)가 바뀐다
          tilt: 0.3 + 0.2 * Math.sin(t * 0.47) + my * 0.9,
          sway: 0.06 * Math.sin(t * 0.29) - mx * 0.15,
          kick,
        });
      }
      const p = Math.min(Math.max(sy / (H || 1), 0), 1);
      // 제자리 주변을 천천히 맴돌고(리사주 궤도), 커서 쪽으로 따라온다.
      // 스크롤 패럴랙스는 넣지 않는다 — 리본이 늦게 올라가면 스크롤을 따라오는 것처럼 보여 어색하다(소유자 피드백). 페이지와 같이 올라가며 옅어지기만 한다.
      const ox = Math.sin(t * 0.5) * W * 0.02 + mx * W * 0.12;
      const oy = Math.cos(t * 0.37) * H * 0.02 + my * H * 0.1;
      core.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) scale(${(1 - p * 0.12).toFixed(4)})`;
      core.style.opacity = String((mobile ? 0.5 : 1) * (1 - p * 0.8)); // 휴대폰은 글 뒤에 깔리므로 조금 옅게
    };

    build();
    if (reduced) {
      frame(8, 0);
      const ro = new ResizeObserver(() => {
        build();
        frame(8, 0);
      });
      ro.observe(root);
      return () => {
        ro.disconnect();
        ribbon?.dispose();
      };
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(root);

    // 프레임: 데스크톱은 화면 주사율 그대로 그린다. 예전처럼 30fps로 묶으면 커서를 따라 크게 움직이는 리본이
    // 계단처럼 끊겨 보였다(소유자 피드백). 휴대폰과 저성능 모드만 30fps.
    // 동적 해상도: 로딩 직후 1.5초는 빼고, 프레임 간격이 목표의 1.25배를 넘는 시간이 0.5초 쌓이면 리본 해상도를
    // 0.82배씩(최저 0.6 — 더 낮추면 늘려 보이는 계단이 거슬린다) 낮춘다. 다시 올리지는 않는다 — 오르내리면 더 거슬린다.
    let rafId = 0;
    let last = 0;
    let warm = 0;
    let slow = 0;
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        last = 0; // 다시 보일 때 긴 공백을 한 프레임으로 치지 않는다
        return;
      }
      const cap = isLow() || mobile ? 30 : 0;
      if (cap && last && now - last < 1000 / cap - 2) return;
      const dt = last ? Math.min(now - last, 100) : 1000 / 60;
      last = now;
      warm += dt;
      if (warm > 1500 && resScale > 0.6) {
        const target = cap ? 1000 / cap : 1000 / 60;
        slow = dt > target * 1.25 ? slow + dt : Math.max(0, slow - dt * 0.5);
        if (slow > 500) {
          resScale = Math.max(0.6, resScale * 0.82);
          slow = 0;
        }
      }
      frame(now / 1000, dt / 1000);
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
      ribbon?.dispose();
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
