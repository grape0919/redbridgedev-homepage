"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import HorizonCanvas from "@/components/hero/HorizonCanvas";
import { useLanguage } from "@/context/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { EASE_SIGNAL } from "@/components/ui/motion";

/* 히어로 "지평선" (2026-12-12 개편)
   소유자가 다리 → 연결망 모핑을 "올드하고 복잡하다"고 해서 걷어냈다. 대신 OpenAI·SpaceX류 AI 기업 히어로처럼
   검은 하늘 + 행성 지평선 + 해돋이 빛 위에 큰 메시지 하나만 둔다.
   - 들어올 때: 지평선이 아래에서 떠오르고, 빛이 옆으로 퍼지고, 메시지가 줄마다 마스크 안에서 올라온다.
   - 스크롤: 화면 고정 없이 패럴랙스만 — 지평선은 느리게, 글은 빠르게 빠진다.
   - 마우스: 해돋이 빛이 포인터를 따라 좌우로 조금 움직인다.
   매 프레임 하는 일은 요소 몇 개의 transform·opacity 갱신뿐이다 (rAF 스로틀). 모션 최소화 설정이면 전부 끈다. */

const subscribeNoop = () => () => {};
const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => true;

const content = {
  ko: {
    label: "AX PARTNER — AI 업무 자동화 · 웹서비스 · 시스템 연동",
    // h1을 줄 단위로 나눠 한 줄씩 마스크 밖에서 올라오게 한다. accent 줄은 강조색
    lines: [
      { text: "업무에 AI를 연결하고," },
      { text: "끝까지 함께 만드는" },
      { text: "AX 파트너", accent: true },
    ],
    description:
      "반복 업무 자동화와 사내 데이터·AI 연결부터 홈페이지·웹서비스 개발까지, 필요한 범위를 함께 정하고 실제 업무에 쓰이게 만듭니다",
    ctaPrimary: "프로젝트 문의하기",
    ctaSecondary: "포트폴리오 보기",
    scroll: "Scroll",
    stats: [
      { value: "9개", label: "구축·운영 프로젝트" },
      { value: "3개", label: "운영 중인 서비스" },
      { value: "1팀", label: "기획부터 운영까지 전담" },
      { value: "24h", label: "문의 회신" },
    ],
  },
  en: {
    label: "AX PARTNER — AI AUTOMATION · WEB SERVICES · INTEGRATION",
    lines: [
      { text: "Connecting AI to your work —" },
      { text: "an AX partner", accent: true },
      { text: "that builds it with you" },
    ],
    description:
      "From automating repetitive work and connecting your data to AI, to websites and web services — we scope it together and make it work in your daily operations",
    ctaPrimary: "Start a Project",
    ctaSecondary: "View Portfolio",
    scroll: "Scroll",
    stats: [
      { value: "9", label: "Projects Built & Run" },
      { value: "3", label: "Services in Production" },
      { value: "1 team", label: "Planning through Operations" },
      { value: "24h", label: "Inquiry Response" },
    ],
  },
};

export default function Hero() {
  const { language } = useLanguage();
  const t = content[language];
  const sectionRef = useRef<HTMLElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeNoop,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // 마우스 패럴랙스: 해돋이 빛이 포인터 쪽으로 조금 따라간다 (터치는 제외, 리렌더 없음)
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let x = 0;
    const apply = () => {
      rafId = 0;
      const flare = flareRef.current;
      if (flare) flare.style.transform = `translate3d(${(x * 8).toFixed(2)}vw, 0, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX / window.innerWidth - 0.5;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // 스크롤 패럴랙스: 히어로가 빠져나가는 동안 지평선은 느리게(+살짝 확대), 글과 수치는 빠르게 사라진다
  useEffect(() => {
    const section = sectionRef.current;
    const horizon = horizonRef.current;
    const contentEl = contentRef.current;
    const stats = statsRef.current;
    if (reducedMotion || !section || !horizon || !contentEl || !stats) return;

    let rafId = 0;
    const apply = () => {
      rafId = 0;
      const h = section.offsetHeight || 1;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      horizon.style.transform = `translate3d(0, ${(p * h * 0.32).toFixed(1)}px, 0) scale(${(1 + p * 0.08).toFixed(4)})`;
      contentEl.style.transform = `translate3d(0, ${(-p * 140).toFixed(1)}px, 0)`;
      contentEl.style.opacity = String(Math.max(0, 1 - p * 1.5));
      stats.style.opacity = String(Math.max(0, 1 - p * 2.2));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      for (const el of [horizon, contentEl, stats]) {
        el.style.transform = "";
        el.style.opacity = "";
      }
    };
  }, [reducedMotion]);

  const go = (id: string, label: string) => {
    trackEvent("cta_click", { location: "hero", label });
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // 등장 순서: 지평선 → 빛 → 라벨 → h1 줄들 → 설명 → 버튼 → 수치
  const lineDelay = (i: number) => 0.55 + i * 0.12;
  const afterLines = lineDelay(t.lines.length);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink [--horizon:0.74]"
    >
      {/* 지평선 — 스크롤 패럴랙스는 바깥(horizonRef), 떠오르는 등장은 안쪽이 맡는다 */}
      <div ref={horizonRef} className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden>
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, y: "14%" }}
          animate={{ opacity: 1, y: "0%" }}
          transition={{ duration: 2.2, delay: 0.1, ease: EASE_SIGNAL }}
        >
          <HorizonCanvas />
          {/* 해돋이 빛 — 마우스는 flareRef, 좌우로 숨 쉬는 움직임은 CSS(.horizon-flare)가 맡는다 */}
          <div ref={flareRef} className="absolute inset-x-0 top-[calc(var(--horizon)*100%)]">
            <motion.div
              className="absolute left-1/2 top-0 h-[44vh] w-[120vw] -translate-x-1/2 -translate-y-1/2 md:w-[78vw]"
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 2.4, delay: 0.8, ease: EASE_SIGNAL }}
            >
              <div className="horizon-flare absolute inset-0" />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* 메시지 — 페이지의 h1. 왼쪽 정렬, 지평선 위 하늘에 놓인다 */}
      <div ref={contentRef} className="relative z-10 flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-[max(7rem,16vh)] sm:px-6 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE_SIGNAL }}
            className="flex items-center gap-3 font-mono text-[11px] tracking-[0.08em] text-mist sm:text-xs"
          >
            <span className="relative h-1.5 w-1.5 shrink-0" aria-hidden>
              <span className="absolute inset-0 rounded-full bg-volt" />
              <span className="signal-ping absolute inset-0 rounded-full bg-volt" />
            </span>
            {t.label}
          </motion.p>

          <h1 className="mt-6 max-w-5xl font-display text-[clamp(36px,5.4vw,80px)] font-semibold leading-[1.05] tracking-[-0.045em] text-paper [text-shadow:0_2px_30px_rgba(7,8,11,0.6)]">
            {t.lines.map((line, i) => (
              <span key={line.text} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className={`block ${line.accent ? "text-volt" : ""}`}
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, delay: lineDelay(i), ease: EASE_SIGNAL }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: afterLines, ease: EASE_SIGNAL }}
            className="mt-7 max-w-xl text-[17px] leading-[1.7] text-[#c9cdd8] sm:text-[18px]"
          >
            {t.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: afterLines + 0.1, ease: EASE_SIGNAL }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                go("contact", "contact");
              }}
              className="btn-primary group px-7 py-3.5 text-[16px]"
            >
              {t.ctaPrimary}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a
              href="#portfolio"
              onClick={(e) => {
                e.preventDefault();
                go("portfolio", "portfolio");
              }}
              className="btn-secondary px-7 py-3.5 text-[16px]"
            >
              {t.ctaSecondary}
            </a>
          </motion.div>
        </div>
      </div>

      {/* 아래 띠 — 행성 표면 위에 수치와 스크롤 힌트 */}
      <div ref={statsRef} className="relative z-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: afterLines + 0.35 }}
          className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-8 border-t border-white/10 pt-6">
            <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 md:max-w-3xl">
              {t.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-1 font-mono text-[11px] tracking-[0.04em] text-mist">{stat.label}</dt>
                  <dd className="font-display text-2xl font-semibold tracking-[-0.03em] text-paper md:text-3xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => document.getElementById("ax")?.scrollIntoView({ behavior: "smooth" })}
              className="hidden shrink-0 flex-col items-center gap-3 text-mist transition-colors hover:text-paper md:flex"
              aria-label={language === "ko" ? "다음 섹션으로 스크롤" : "Scroll to next section"}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{t.scroll}</span>
              <span className="relative block h-10 w-px overflow-hidden bg-border-strong" aria-hidden>
                <span className="scroll-line absolute inset-0 bg-paper" />
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
