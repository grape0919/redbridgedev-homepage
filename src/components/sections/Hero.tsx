"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { CaretDown, Sparkle } from "@phosphor-icons/react";
import Image from "next/image";
import BridgeCanvas from "@/components/hero/BridgeCanvas";
import { useLanguage } from "@/context/LanguageContext";
import { trackEvent } from "@/lib/analytics";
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
    subtitle: "AI Transformation · Web · App Partner",
    tagline1: "업무에 AI를 연결하고,",
    taglineHighlight: "끝까지 함께 만드는",
    tagline2: "AX 파트너",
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
    subtitle: "AI Transformation · Web · App Partner",
    tagline1: "Connecting AI to your work —",
    taglineHighlight: "an AX partner",
    tagline2: "that builds it with you",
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
  const glowRef = useRef<HTMLDivElement>(null);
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

  // 마우스 글로우: setState 대신 rAF 스로틀 + 직접 스타일 갱신 —
  // mousemove마다 Hero 전체가 리렌더되는 것을 막는다.
  useEffect(() => {
    let rafId = 0;
    let pending: MouseEvent | null = null;

    const apply = () => {
      rafId = 0;
      const e = pending;
      const container = containerRef.current;
      const glow = glowRef.current;
      if (!e || !container || !glow) return;
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      glow.style.background = `radial-gradient(circle at ${50 + x * 20}% ${
        50 + y * 20
      }%, rgba(220, 38, 38, 0.18) 0%, transparent 55%)`;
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
  // 스크롤마다 하는 일은 요소 3개의 transform·opacity 갱신뿐이다 (rAF로 한 프레임에 한 번).
  useEffect(() => {
    const section = containerRef.current;
    const sticky = stickyRef.current;
    const bridge = bridgeRef.current;
    const contentEl = contentRef.current;
    const hint = hintRef.current;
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
      for (const el of [contentEl, hint, bridge]) {
        el.style.opacity = "";
        el.style.transform = "";
        el.style.visibility = "";
      }
    };
  }, [pinned]);

  const scrollToAbout = () => {
    const element = document.getElementById("about");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="hero" ref={containerRef} className="relative bg-black">
      {/* 화면에 고정되는 히어로 본체 — 아래 여백(고정 구간)을 스크롤하는 동안 자리를 지킨다.
          글이 화면보다 길면 top을 음수로 잡아 글 끝이 화면 아래에 닿은 뒤 고정된다(스크롤 연출 effect가 계산). */}
      <div
        ref={stickyRef}
        className="sticky top-0 min-h-screen flex items-center justify-center overflow-hidden"
      >
      {/* Background — 그리드와 와이어프레임 다리(2D 캔버스). 다리는 모든 기기에 그린다 */}
      <div className="absolute inset-0 grid-pattern opacity-60" aria-hidden />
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
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/10 via-black/30 to-black" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.45)_0%,_transparent_45%,_rgba(0,0,0,0.5)_100%)]" />

      {/* Mouse-tracked red glow (rAF로 직접 갱신 — React 리렌더 없음) */}
      <div
        ref={glowRef}
        className="absolute inset-0 opacity-60 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(220, 38, 38, 0.18) 0%, transparent 55%)",
        }}
      />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 text-center"
      >

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex items-center justify-center gap-2 mb-6"
        >
          <Sparkle weight="fill" className="w-5 h-5 text-red-400" />
          <span className="text-red-400 text-sm tracking-widest uppercase font-medium [text-shadow:0_0_12px_rgba(220,38,38,0.6)]">
            {t.subtitle}
          </span>
          <Sparkle weight="fill" className="w-5 h-5 text-red-400" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mb-6"
        >
          <Image
            src="/logo_white.png"
            alt="RED BRIDGE DEV"
            width={500}
            height={120}
            className="h-12 sm:h-14 md:h-16 w-auto mx-auto drop-shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
            priority
          />
        </motion.div>

        {/* 가장 큰 요소는 로고가 아니라 메시지 — 페이지의 h1 */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6 max-w-4xl mx-auto text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.8)]"
        >
          {t.tagline1}
          <br className="hidden sm:block" />{" "}
          <span className="text-red-400">{t.taglineHighlight}</span> {t.tagline2}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="text-lg sm:text-xl mb-10 max-w-2xl mx-auto text-gray-300 [text-shadow:0_2px_12px_rgba(0,0,0,0.8)]"
        >
          {t.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <motion.a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              trackEvent("cta_click", { location: "hero", label: "contact" });
              document
                .getElementById("contact")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn-primary px-8 py-4"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 50px rgba(220, 38, 38, 0.6)",
            }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="flex items-center gap-2">
              {t.ctaPrimary}
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                →
              </motion.span>
            </span>
          </motion.a>

          <motion.a
            href="#portfolio"
            onClick={(e) => {
              e.preventDefault();
              trackEvent("cta_click", { location: "hero", label: "portfolio" });
              document
                .getElementById("portfolio")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn-secondary px-8 py-4"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t.ctaSecondary}
          </motion.a>
        </motion.div>

        {/* Stats on glass */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="mt-20 rounded-3xl p-6 sm:p-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4 max-w-4xl mx-auto border border-white/15 bg-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.35)]"
        >
          {t.stats.map((stat, index) => (
            <div key={stat.label} className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.7 + index * 0.1, type: "spring" }}
                className="text-3xl sm:text-4xl font-bold text-red-400 mb-2 [text-shadow:0_0_20px_rgba(220,38,38,0.5)]"
              >
                {stat.value}
              </motion.div>
              <div className="text-sm text-gray-300">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 모핑이 끝날 때 나타나는 한 줄 설명 */}
      {pinned && (
        <div
          ref={captionRef}
          className="absolute inset-x-0 bottom-[9%] z-10 px-6 text-center pointer-events-none opacity-0"
        >
          <p className="text-xl sm:text-3xl font-bold tracking-tight text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.9)]">
            {t.morphTitle}
          </p>
          <p className="mt-2 text-sm sm:text-base text-gray-300 [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]">
            {t.morphSub}
          </p>
        </div>
      )}

      {/* Scroll indicator */}
      <div ref={hintRef} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
      <motion.button
        onClick={scrollToAbout}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="text-gray-300 hover:text-red-400 transition-colors cursor-pointer"
        aria-label={language === "ko" ? "다음 섹션으로 스크롤" : "Scroll to next section"}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-xs tracking-widest uppercase">{t.scroll}</span>
          <CaretDown size={24} weight="bold" />
        </motion.div>
      </motion.button>
      </div>
      </div>

      {/* 고정 구간 — 이 높이만큼 스크롤하는 동안 히어로가 화면에 머물며 다리가 연결망으로 바뀐다 */}
      {pinned && <div className="h-[70vh] md:h-[85vh]" aria-hidden />}
    </section>
  );
}
