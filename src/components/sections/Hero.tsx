"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import BridgeCanvas from "@/components/hero/BridgeCanvas";
import { useLanguage } from "@/context/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { EASE_SIGNAL, MorphOrb } from "@/components/ui/motion";
import {
  subscribePerfMode,
  getPerfLowSnapshot,
  getPerfLowServerSnapshot,
} from "@/lib/perfMode";

// 데스크톱 판정 — 다리는 모든 기기에 그리되, 모바일은 20fps로 그리고 스크롤 연출(scrub)은 생략한다.
const subscribeMediaQuery = () => () => {};
const getDesktopSnapshot = () =>
  window.matchMedia("(min-width: 768px)").matches;
const getServerSnapshot = () => false;

// 저사양 기기 감지 — 명백히 약한 기기(2코어·2GB 이하)이거나 모션 최소화 설정이면
// 3D 다리 대신 정적 배경(그리드·글로우)을 쓰고 스크롤 scrub 변형을 생략한다.
// 4코어·4GB급은 충분히 도는 경우가 많아 스펙으로 막지 않고,
// 실측 FPS 워치독(PerfWatchdog)이 실제로 느린 기기만 골라 저성능 모드로 전환한다.
const getLowPowerSnapshot = () => {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    (navigator.hardwareConcurrency || 8) <= 2 ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};
const getLowPowerServerSnapshot = () => true;

// 모션 최소화 설정 — 스크롤 연출(고정 구간 + 모핑)을 끄는 유일한 조건
const getReducedMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => true;

const content = {
  ko: {
    eyebrow: "AX PARTNER — AI 업무 자동화 · 웹서비스 · 시스템 연동",
    // h1을 줄 단위로 나눠 한 줄씩 마스크 밖에서 올라오게 한다. accent 줄은 볼트색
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
    morphTitle: "흩어진 업무 도구를 AI로 연결합니다",
    morphSub: "메일, 문서, 사내 데이터를 하나의 흐름으로",
    network: {
      hub: "AI",
      nodes: ["메일", "문서", "메신저", "스프레드시트", "사내 DB", "업무 시스템"],
    },
    stats: [
      { value: "9개", label: "구축·운영 프로젝트" },
      { value: "3개", label: "운영 중인 서비스" },
      { value: "1팀", label: "기획부터 운영까지 전담" },
      { value: "24h", label: "문의 회신" },
    ],
  },
  en: {
    eyebrow: "AX PARTNER — AI AUTOMATION · WEB SERVICES · INTEGRATION",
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
    morphTitle: "Your scattered tools, connected through AI",
    morphSub: "Email, documents and internal data in one flow",
    network: {
      hub: "AI",
      nodes: ["Email", "Documents", "Messenger", "Spreadsheets", "Database", "Internal tools"],
    },
    stats: [
      { value: "9", label: "Projects Built & Run" },
      { value: "3", label: "Services in Production" },
      { value: "1 team", label: "Planning through Operations" },
      { value: "24h", label: "Inquiry Response" },
    ],
  },
};

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const isDesktop = useSyncExternalStore(
    subscribeMediaQuery,
    getDesktopSnapshot,
    getServerSnapshot
  );
  const lowPower = useSyncExternalStore(
    subscribeMediaQuery,
    getLowPowerSnapshot,
    getLowPowerServerSnapshot
  );
  // 실측 FPS 워치독이 켠 저성능 모드 — 스펙 추정 게이트를 통과한 약한 GPU도 잡는다
  const perfLow = useSyncExternalStore(
    subscribePerfMode,
    getPerfLowSnapshot,
    getPerfLowServerSnapshot
  );
  // 데스크톱이면 항상 회전하며 그려지는 다리를 보여 준다. 저사양·저성능·모션 최소화면 낮은 fps로 그리고 스크롤 연출은 생략한다.
  // 2D 캔버스라 휴대폰에서도 부담이 작다 (프레임당 약 0.4ms) — 모든 기기에 다리를 그린다.
  const show3D = true;
  const animate3D = !lowPower && !perfLow;
  // 스크롤 연출(히어로 고정 + 다리 → 연결망 모핑)은 저사양·저성능 모드에서도 켠다.
  // 처음에는 정상 모드에서만 켰더니, 저성능 모드로 넘어간 PC에서는 다리만 보이고 끝났다 (2026-12, 소유자 확인).
  // 캔버스 계산이 가벼워(프레임당 1ms 미만) 막을 이유가 없다. 끄는 경우는 "모션 최소화" 설정뿐이다.
  const reducedMotion = useSyncExternalStore(
    subscribeMediaQuery,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const pinned = !reducedMotion;
  const scrollProgress = useRef(0);

  // 히어로가 화면 밖이면 3D 렌더 루프를 멈춘다 (아래 섹션을 스크롤할 때 프레임 확보)
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    const section = containerRef.current;
    if (!show3D || !section) return;
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    io.observe(section);
    return () => io.disconnect();
  }, [show3D, animate3D, isDesktop]);
  const { language } = useLanguage();

  const t = content[language];

  // 포인터 패럴랙스: 모핑 오브가 포인터 반대쪽으로 살짝 밀린다 (깊이감).
  // setState 대신 rAF 스로틀 + 직접 transform 갱신 — mousemove마다 Hero가 리렌더되지 않는다.
  useEffect(() => {
    let rafId = 0;
    let pending: MouseEvent | null = null;

    const apply = () => {
      rafId = 0;
      const e = pending;
      const orb = orbRef.current;
      if (!e || !orb) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      orb.style.transform = `translate3d(${(-x * 56).toFixed(1)}px, ${(-y * 40).toFixed(1)}px, 0)`;
    };

    const handleMouseMove = (e: MouseEvent) => {
      pending = e;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // 스크롤 연출 (2026-12): 히어로를 화면에 고정해 둔 구간(pinned)을 스크롤하는 동안
  //  - 글은 위로 올라가며 사라지고 (패럴렉스)
  //  - 다리는 선이 풀려 "업무 도구 ↔ AI" 연결망으로 바뀌고 (모핑 — BridgeCanvas가 scrollProgress를 읽는다)
  //  - 끝에 한 줄 설명이 나타난다.
  // 고정이 풀린 뒤에는 캔버스가 화면보다 느리게 올라간다.
  // 스크롤마다 하는 일은 요소 몇 개(글·힌트·설명·다리·오브)의 transform·opacity 갱신뿐이다 (rAF로 한 프레임에 한 번).
  useEffect(() => {
    const section = containerRef.current;
    const sticky = stickyRef.current;
    const bridge = bridgeRef.current;
    const contentEl = contentRef.current;
    const hint = hintRef.current;
    const orb = orbRef.current;
    if (!pinned || !section || !sticky || !bridge || !contentEl || !hint) return;

    const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
    let top = 0;
    let stick = 0; // 글이 화면보다 길면(작은 휴대폰) 그만큼 더 스크롤한 뒤에 고정된다
    let pinLen = 1;
    let vh = 1;
    let rafId = 0;

    const apply = () => {
      rafId = 0;
      const y = window.scrollY - top - stick;
      const p = clamp(y / pinLen);
      scrollProgress.current = p;

      const out = clamp(p / 0.4);
      contentEl.style.opacity = String(1 - out);
      contentEl.style.transform = `translate3d(0, ${-p * 90}px, 0)`;
      contentEl.style.visibility = out >= 1 ? "hidden" : "visible";
      hint.style.opacity = String(1 - clamp(p / 0.15));
      hint.style.visibility = p >= 0.15 ? "hidden" : "visible";

      const caption = captionRef.current;
      if (caption) {
        const c = clamp((p - 0.62) / 0.25);
        caption.style.opacity = String(c);
        caption.style.transform = `translate3d(0, ${(1 - c) * 18}px, 0)`;
      }

      const exit = clamp((y - pinLen) / vh);
      bridge.style.transform = `translate3d(0, ${exit * vh * 0.3}px, 0)`;

      // 다리가 연결망으로 바뀌는 동안 모핑 오브는 옅어져 연결망 노드를 가리지 않는다
      if (orb) orb.style.opacity = String(1 - p * 0.7);
    };

    const measure = () => {
      vh = window.innerHeight;
      stick = Math.max(0, sticky.offsetHeight - vh);
      sticky.style.top = `${-stick}px`;
      top = section.getBoundingClientRect().top + window.scrollY;
      pinLen = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      apply();
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sticky);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      scrollProgress.current = 0;
      sticky.style.top = "";
      if (orb) orb.style.opacity = "";
      for (const el of [contentEl, hint, bridge]) {
        el.style.opacity = "";
        el.style.transform = "";
        el.style.visibility = "";
      }
    };
  }, [pinned]);

  const scrollToNext = () => {
    document.getElementById("ax")?.scrollIntoView({ behavior: "smooth" });
  };

  // 등장 순서: 라벨 → h1 줄들 → 설명 → 버튼 → 수치 (80~120ms 간격)
  const lineDelay = (i: number) => 0.35 + i * 0.12;
  const afterLines = lineDelay(t.lines.length);

  return (
    <section id="hero" ref={containerRef} className="relative bg-ink">
      {/* 화면에 고정되는 히어로 본체 — 아래 여백(고정 구간)을 스크롤하는 동안 자리를 지킨다.
          글이 화면보다 길면 top을 음수로 잡아 글 끝이 화면 아래에 닿은 뒤 고정된다(스크롤 연출 effect가 계산). */}
      <div
        ref={stickyRef}
        className="sticky top-0 min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* 격자 — 가운데만 보이고 가장자리로 사라진다 */}
        <div
          className="absolute inset-0 grid-pattern [mask-image:radial-gradient(ellipse_70%_60%_at_50%_42%,#000_25%,transparent_75%)]"
          aria-hidden
        />

        {/* 모핑 오브 — 포인터 패럴랙스는 바깥 래퍼(orbRef)가, 모핑은 안쪽 레이어가 맡는다 */}
        <div
          ref={orbRef}
          className="absolute inset-0 pointer-events-none transition-transform duration-700 ease-out"
          aria-hidden
        >
          <MorphOrb
            size={760}
            className="left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 opacity-70 md:left-auto md:right-[-14%] md:top-[46%] md:translate-x-0 md:opacity-90"
          />
        </div>

        {show3D && (
          <div ref={bridgeRef} className="absolute inset-0 pointer-events-none" aria-hidden>
            <BridgeCanvas
              lowFps={!animate3D || !isDesktop}
              active={heroVisible}
              scroll={scrollProgress}
              labels={t.network}
            />
          </div>
        )}

        {/* Scrim — 선이 가는 다리가 묻히지 않도록 옅게, 아래쪽만 다음 섹션으로 자연스럽게 어둡힌다 */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-ink/0 via-ink/25 to-ink" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_rgba(7,8,11,0.55)_0%,_transparent_50%)]" />

        {/* Content */}
        <div
          ref={contentRef}
          className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-32 text-center sm:px-6 lg:px-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE_SIGNAL }}
            className="inline-flex items-center gap-3 rounded-full border border-border-strong bg-surface/70 px-4 py-2 font-mono text-[11px] tracking-[0.06em] text-[#c9cdd8] sm:text-[13px]"
          >
            <span className="relative h-2 w-2 shrink-0" aria-hidden>
              <span className="absolute inset-0 rounded-full bg-volt" />
              <span className="signal-ping absolute inset-0 rounded-full bg-volt" />
            </span>
            {t.eyebrow}
          </motion.div>

          {/* 가장 큰 요소는 로고가 아니라 메시지 — 페이지의 h1. 줄마다 마스크 안에서 올라온다 */}
          <h1 className="mx-auto mt-8 max-w-6xl font-display text-[clamp(38px,6vw,88px)] font-bold leading-[1.06] tracking-[-0.045em] text-paper [text-shadow:0_2px_24px_rgba(7,8,11,0.85)]">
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
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: afterLines, ease: EASE_SIGNAL }}
            className="mx-auto mt-8 max-w-2xl text-[17px] leading-[1.7] text-[#c9cdd8] sm:text-[19px] [text-shadow:0_2px_12px_rgba(7,8,11,0.9)]"
          >
            {t.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: afterLines + 0.1, ease: EASE_SIGNAL }}
            className="mt-10 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                trackEvent("cta_click", { location: "hero", label: "contact" });
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-primary group px-8 py-4 text-[17px]"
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
                trackEvent("cta_click", { location: "hero", label: "portfolio" });
                document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-secondary px-8 py-4 text-[17px]"
            >
              {t.ctaSecondary}
            </a>
          </motion.div>

          {/* 수치 띠 */}
          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: afterLines + 0.25, ease: EASE_SIGNAL }}
            className="mx-auto mt-16 grid max-w-4xl grid-cols-2 overflow-hidden rounded-3xl border border-border bg-surface/80 sm:grid-cols-4"
          >
            {t.stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`flex flex-col-reverse px-5 py-6 text-left ${index % 2 === 1 ? "border-l border-border" : ""} ${
                  index >= 2 ? "border-t border-border sm:border-t-0" : ""
                } ${index === 2 ? "sm:border-l" : ""}`}
              >
                <dt className="mt-1.5 text-sm text-mist">{stat.label}</dt>
                <dd
                  className={`font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl ${
                    index === t.stats.length - 1 ? "text-volt" : "text-paper"
                  }`}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* 모핑이 끝날 때 나타나는 한 줄 설명 */}
        {pinned && (
          <div
            ref={captionRef}
            className="absolute inset-x-0 bottom-[9%] z-10 px-6 text-center pointer-events-none opacity-0"
          >
            <p className="font-mono text-xs tracking-[0.08em] text-volt">AX — DATA × AI</p>
            <p className="mt-3 font-display text-2xl font-bold tracking-[-0.03em] text-paper sm:text-4xl [text-shadow:0_2px_16px_rgba(7,8,11,0.9)]">
              {t.morphTitle}
            </p>
            <p className="mt-2 text-sm text-mist sm:text-base [text-shadow:0_2px_12px_rgba(7,8,11,0.9)]">
              {t.morphSub}
            </p>
          </div>
        )}

        {/* 스크롤 힌트 — 세로선이 위에서 아래로 흘러내린다 */}
        {/* 낮은 화면(높이 960px 미만)에서는 수치 띠와 겹치므로 숨긴다 */}
        <div ref={hintRef} className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 [@media(min-height:960px)]:block">
          <motion.button
            type="button"
            onClick={scrollToNext}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: afterLines + 0.6 }}
            className="flex flex-col items-center gap-3 text-mist transition-colors hover:text-volt"
            aria-label={language === "ko" ? "다음 섹션으로 스크롤" : "Scroll to next section"}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{t.scroll}</span>
            <span className="relative block h-10 w-px overflow-hidden bg-border-strong" aria-hidden>
              <span className="scroll-line absolute inset-0 bg-volt" />
            </span>
          </motion.button>
        </div>
      </div>

      {/* 고정 구간 — 이 높이만큼 스크롤하는 동안 히어로가 화면에 머물며 다리가 연결망으로 바뀐다 */}
      {pinned && <div className="h-[70vh] md:h-[85vh]" aria-hidden />}
    </section>
  );
}
