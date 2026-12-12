"use client";

import { useEffect, useRef } from "react";

/* 히어로 배경 "지평선" (2026-12-12, 소유자 요청으로 다리 → 연결망 모핑을 걷어내고 교체)
   검은 하늘 아래로 커다란 행성의 곡선이 걸리고, 가장자리에 해돋이 빛이 번진다.
   - 크기가 바뀔 때만 한 번 그리는 정적 캔버스다. 매 프레임 그리지 않는다.
     움직임(떠오르기·스크롤 패럴랙스·빛 흔들림)은 부모 요소의 transform/opacity와 CSS가 맡는다.
   - 필터·shadowBlur 없이 그라데이션과 겹친 선만 쓴다 (저사양 PC 규칙).
   - 지평선 높이는 부모의 CSS 변수 --horizon(0~1), 빛 색은 --ion을 읽는다 → 팔레트를 바꾸면 따라 바뀐다. */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// CSS 색 문자열 → [r, g, b]. 캔버스가 정규화해 주는 값(#rrggbb 또는 rgba())을 읽는다.
function toRgb(ctx: CanvasRenderingContext2D, color: string, fallback: string): [number, number, number] {
  ctx.fillStyle = fallback;
  if (color) ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = v.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]), Number(m[1]), Number(m[2])] : [124, 108, 255];
}

export default function HorizonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const draw = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // 부드러운 그라데이션이라 1.5배면 충분
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const styles = getComputedStyle(canvas);
      const ratio = parseFloat(styles.getPropertyValue("--horizon")) || 0.74;
      const [ir, ig, ib] = toRgb(ctx, styles.getPropertyValue("--ion").trim(), "#7c6cff");
      const ion = (a: number) => `rgba(${ir},${ig},${ib},${a})`;

      const hy = h * ratio; // 지평선 꼭대기
      const R = Math.max(w * 0.9, 820); // 화면이 넓을수록 곡선이 잘 보이고, 휴대폰에서는 거의 평평하다
      const cx = w / 2;
      const cy = hy + R;

      // 1) 별 — 아주 옅게. 시드가 고정이라 다시 그려도 자리가 같다
      const rand = mulberry32(7);
      const count = Math.round((w * hy) / 6500);
      for (let i = 0; i < count; i++) {
        const x = rand() * w;
        const y = rand() * hy * 0.94;
        const r = rand() < 0.07 ? 1.1 : 0.35 + rand() * 0.5;
        ctx.fillStyle = `rgba(242,243,247,${(0.07 + rand() * 0.33).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2) 대기 빛 — 행성 둘레에서 바깥으로 퍼지고, 가운데가 가장 밝다(가장자리로 갈수록 옅게 깎는다)
      const off = document.createElement("canvas");
      off.width = canvas.width;
      off.height = canvas.height;
      const o = off.getContext("2d");
      if (o) {
        o.setTransform(dpr, 0, 0, dpr, 0, 0);
        const glow = o.createRadialGradient(cx, cy, R, cx, cy, R + h * 0.62);
        glow.addColorStop(0, ion(0.62));
        glow.addColorStop(0.03, ion(0.36));
        glow.addColorStop(0.12, ion(0.16));
        glow.addColorStop(0.36, ion(0.05));
        glow.addColorStop(1, ion(0));
        o.fillStyle = glow;
        o.fillRect(0, 0, w, h);
        o.globalCompositeOperation = "destination-in";
        const falloff = o.createLinearGradient(0, 0, w, 0);
        falloff.addColorStop(0, "rgba(0,0,0,0.12)");
        falloff.addColorStop(0.5, "rgba(0,0,0,1)");
        falloff.addColorStop(1, "rgba(0,0,0,0.12)");
        o.fillStyle = falloff;
        o.fillRect(0, 0, w, h);
        ctx.drawImage(off, 0, 0, w, h);
      }

      // 3) 행성 몸체 — 지평선 바로 아래만 살짝 밝고, 바닥은 다음 섹션 배경색(잉크)으로 이어진다
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      const body = ctx.createLinearGradient(0, hy, 0, h);
      body.addColorStop(0, "#11141c");
      body.addColorStop(0.4, "#090a0f");
      body.addColorStop(1, "#07080b");
      ctx.fillStyle = body;
      ctx.fill();

      // 4) 표면의 점선 위도선 — 데이터 격자처럼 아주 옅게
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.setLineDash([1.5, 9]);
      ctx.lineWidth = 1;
      for (let k = 1; k <= 5; k++) {
        ctx.strokeStyle = `rgba(242,243,247,${(0.1 - k * 0.016).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, R - k * k * 9 - k * 16, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 5) 가장자리 빛 — 굵고 옅은 선부터 가늘고 밝은 선까지 겹쳐 번짐을 낸다 (blur 없음)
      const rim = ctx.createLinearGradient(cx - w * 0.6, 0, cx + w * 0.6, 0);
      rim.addColorStop(0, ion(0));
      rim.addColorStop(0.28, ion(0.6));
      rim.addColorStop(0.5, "rgba(255,255,255,1)");
      rim.addColorStop(0.72, ion(0.6));
      rim.addColorStop(1, ion(0));
      ctx.strokeStyle = rim;
      for (const [lineWidth, alpha] of [
        [18, 0.05],
        [8, 0.12],
        [3, 0.38],
        [1.2, 1],
      ]) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.arc(cx, cy, R, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    let rafId = 0;
    const schedule = () => {
      if (!rafId)
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          draw();
        });
    };
    draw();
    const ro = new ResizeObserver(schedule);
    ro.observe(parent);
    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
