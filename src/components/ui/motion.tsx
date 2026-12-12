"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

/* Signal 모션 토큰 — 페이드 인 업 36px · 900ms · 요소마다 80ms 간격 */
export const EASE_SIGNAL = [0.2, 0.8, 0.2, 1] as const;

/* 동작 줄이기 설정. 서버와 hydration 중에는 false로 서버와 똑같이 그려 HTML 구조가 어긋나지 않게 하고,
   직후 실제 값으로 다시 그린다. framer의 useReducedMotion을 렌더 분기에 쓰면 설정한 방문자에게
   첫 렌더가 서버와 달라져 React #418이 났다 (포트폴리오 일러스트, 2026-12-12 검토). */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
export function useReducedMotionSafe() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/* 화면에 들어올 때 아래에서 올라오며 나타난다 (IntersectionObserver 한 번 — 스크롤마다 계산하지 않는다).
   data-reveal: JS가 꺼져 있으면 layout의 <noscript> 스타일이 처음부터 보이게 한다 — 서버 HTML의 시작값이 투명이다. */
export function Reveal({
  children,
  delay = 0,
  y = 36,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "span";
}) {
  const Comp = as === "li" ? motion.li : as === "span" ? motion.span : motion.div;
  return (
    <Comp
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE_SIGNAL }}
    >
      {children}
    </Comp>
  );
}

/* 포인터 위치를 CSS 변수(--mx, --my)로 넘겨 .spotlight 카드의 빛이 따라오게 한다.
   리렌더 없이 style만 바꾸고, 호버 중인 카드 하나만 갱신한다. */
export function trackSpotlight(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/* 요소가 화면을 지나가는 동안 0→1로 움직이는 진행도 — 패럴랙스·진행선에 쓴다 */
type ScrollOffset = NonNullable<NonNullable<Parameters<typeof useScroll>[0]>["offset"]>;
export function useSectionProgress<T extends HTMLElement>(
  offset: ScrollOffset = ["start end", "end start"]
) {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return { ref, progress: scrollYProgress };
}

/* 모핑 오브 — 채움 블롭 2개는 회전·크기(transform)만, 외곽선은 border-radius 모핑.
   parallax가 있으면 스크롤에 따라 천천히 떠오른다. 장식이라 aria-hidden. */
export function MorphOrb({
  size = 560,
  className = "",
  parallax,
  intensity = 1,
}: {
  size?: number;
  className?: string;
  parallax?: MotionValue<number>;
  intensity?: number;
}) {
  const fallback = useScroll().scrollYProgress;
  const y = useTransform(parallax ?? fallback, [0, 1], parallax ? [120, -120] : [0, 0]);
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      style={{ width: size, height: size, y }}
    >
      <div
        className="orb-blob absolute inset-[14%]"
        style={{
          opacity: 0.85 * intensity,
          background:
            "radial-gradient(circle at 32% 30%, color-mix(in srgb, var(--holo-b) 55%, transparent) 0%, color-mix(in srgb, var(--holo-a) 38%, transparent) 38%, color-mix(in srgb, var(--ion) 14%, transparent) 62%, transparent 72%)",
        }}
      />
      <div
        className="orb-blob-2 absolute inset-[22%]"
        style={{
          opacity: 0.6 * intensity,
          background:
            "radial-gradient(circle at 65% 65%, color-mix(in srgb, var(--holo-d) 45%, transparent) 0%, color-mix(in srgb, var(--holo-e) 16%, transparent) 45%, transparent 70%)",
        }}
      />
      <div className="orb-outline absolute inset-[6%] border border-paper/20" />
      <div className="orb-dashed absolute inset-0 border border-dashed border-paper/15" />
    </motion.div>
  );
}
