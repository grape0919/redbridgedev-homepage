"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import SignalField from "@/components/hero/SignalField";
import { useLanguage } from "@/context/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { scrollToSection } from "@/lib/scrollToSection";

/* 히어로 "신호장(Signal Field)" (2026-12-12 개편)
   소유자가 다리 → 연결망 모핑을 "올드하고 복잡하다"고 해서 걷어냈고, 이어서 "신비로운" 요즘 AI 무드를 요청했다.
   초점이 나간 입자들이 떠다니는 어두운 공간 + 무지갯빛 테두리의 액체 코어(SignalField) 위에 큰 메시지 하나를 둔다.
   - 강조는 색이 아니라 굵기 대비(가는 글 + 굵은 "AX 파트너")와 홀로그램 소재(.text-holo)로 한다. 팔레트는 모노.
   - 들어올 때: 배경이 밝아지고 코어가 커지며 나타나고, 메시지가 줄마다 마스크 안에서 올라온다.
   - 스크롤: 화면 고정 없이 패럴랙스만 — 배경·코어는 SignalField가, 글과 수치는 여기서 빠르게 빼낸다.
   매 프레임 하는 일은 요소 몇 개의 transform·opacity 갱신뿐이다 (rAF 스로틀). 모션 최소화 설정이면 전부 끈다.
   - 첫 등장은 CSS 애니메이션(globals.css .enter-*)이다. framer의 initial로 하면 서버 HTML이 투명·마스크 밖 상태라
     JS가 오기 전(또는 꺼져 있으면) 첫 화면이 검게 비었다 (2026-12-12 검토). */

const subscribeNoop = () => () => {};
const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => true;

const content = {
  ko: {
    label: "AX PARTNER — AI 업무 자동화 · 웹서비스 · 시스템 연동",
    status: "STATUS — ONLINE",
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
    partner: { badge: "토스페이먼츠 협력사", text: "결제 도입 시 가입비·수수료 할인" },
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
    status: "STATUS — ONLINE",
    lines: [
      { text: "Connecting AI to your work —" },
      { text: "an AX partner", accent: true },
      { text: "that builds it with you" },
    ],
    description:
      "From automating repetitive work and connecting your data to AI, to websites and web services — we scope it together and make it work in your daily operations",
    ctaPrimary: "Start a Project",
    ctaSecondary: "View Portfolio",
    partner: { badge: "Toss Payments partner", text: "Sign-up and fee discounts when you add payments" },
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
  const clockRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeNoop,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // 오른쪽 위 시계 (KST) — 살아 있는 시스템 느낌. 1초마다 글자만 바꾼다 (리렌더 없음)
  useEffect(() => {
    const el = clockRef.current;
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      el.textContent = fmt.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // 스크롤 패럴랙스: 히어로가 빠져나가는 동안 글과 수치가 빠르게 사라진다 (배경·코어는 SignalField가 맡는다)
  useEffect(() => {
    const section = sectionRef.current;
    const contentEl = contentRef.current;
    const stats = statsRef.current;
    if (reducedMotion || !section || !contentEl || !stats) return;

    let rafId = 0;
    const apply = () => {
      rafId = 0;
      const h = section.offsetHeight || 1;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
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
      for (const el of [contentEl, stats]) {
        el.style.transform = "";
        el.style.opacity = "";
      }
    };
  }, [reducedMotion]);

  const go = (id: string, label: string) => {
    trackEvent("cta_click", { location: "hero", label });
    scrollToSection(id);
  };

  const delay = (s: number) => ({ animationDelay: `${s}s` });

  // 등장 순서: 배경·코어 → 라벨 → h1 줄들 → 설명 → 버튼 → 수치
  const lineDelay = (i: number) => 0.55 + i * 0.12;
  const afterLines = lineDelay(t.lines.length);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink"
    >
      {/* 배경 — 떠다니는 입자 + 무지갯빛 액체 코어. 가장자리는 어둡게 눌러 시선을 가운데로 모은다 */}
      <div className="enter-fade pointer-events-none absolute inset-0" style={{ animationDuration: "1.6s" }} aria-hidden>
        <SignalField />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,transparent_45%,rgba(7,8,11,0.55)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
      </div>

      {/* 메시지 — 페이지의 h1. 왼쪽 정렬, 지평선 위 하늘에 놓인다 */}
      <div ref={contentRef} className="relative z-10 flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-[max(7rem,16vh)] sm:px-6 lg:px-8">
          <div
            className="enter-up flex items-start justify-between gap-6 font-mono text-[11px] tracking-[0.08em] text-mist sm:text-xs"
            style={delay(0.4)}
          >
            <p className="flex items-center gap-3">
              <span className="relative h-1.5 w-1.5 shrink-0" aria-hidden>
                <span className="absolute inset-0 rounded-full bg-paper" />
                <span className="signal-ping absolute inset-0 rounded-full bg-paper" />
              </span>
              {t.label}
            </p>
            <p className="hidden shrink-0 text-right md:block">
              <span className="block text-text-muted">{t.status}</span>
              <span className="mt-1 block text-paper">
                KST <span ref={clockRef}>--:--:--</span>
              </span>
            </p>
          </div>

          <h1 className="mt-6 max-w-5xl font-display text-[clamp(36px,5.4vw,80px)] font-light leading-[1.05] tracking-[-0.045em] text-paper [text-shadow:0_2px_30px_rgba(7,8,11,0.6)]">
            {t.lines.map((line, i) => (
              <span key={line.text} className="block overflow-hidden pb-[0.06em]">
                <span className={`enter-line block ${line.accent ? "text-holo font-semibold" : ""}`} style={delay(lineDelay(i))}>
                  {line.text}
                </span>
              </span>
            ))}
          </h1>

          <p className="enter-up mt-7 max-w-xl text-[17px] leading-[1.7] text-[#c9cdd8] sm:text-[18px]" style={delay(afterLines)}>
            {t.description}
          </p>

          <div className="enter-up mt-10 flex flex-col gap-3 sm:flex-row" style={delay(afterLines + 0.1)}>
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
          </div>

          {/* 토스페이먼츠 협력사 표기 — 히어로의 중심(AX 파트너)을 흐리지 않게 버튼 아래 작은 한 줄로, 결제 도입 페이지로 연결 */}
          <Link
            href="/payments/"
            onClick={() => trackEvent("cta_click", { location: "hero", label: "payments_partner" })}
            className="enter-up group mt-6 flex w-fit flex-col items-start gap-3 font-mono text-xs tracking-[0.04em] text-mist transition-colors hover:text-paper sm:flex-row sm:items-center sm:gap-4"
            style={delay(afterLines + 0.2)}
          >
            {/* 토스페이먼츠 공식 로고(어두운 배경용). 색·비율·효과를 바꾸지 않고 그대로 쓴다 */}
            <Image
              src="/partners/toss-payments-logo-white.png"
              alt={language === "ko" ? "토스페이먼츠" : "Toss Payments"}
              width={720}
              height={86}
              className="h-[18px] w-auto"
            />
            <span className="inline-flex items-center gap-2.5">
              <span className="rounded-full border border-border-strong px-2.5 py-1 text-paper">{t.partner.badge}</span>
              {t.partner.text}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      {/* 아래 띠 — 행성 표면 위에 수치와 스크롤 힌트 */}
      <div ref={statsRef} className="relative z-10">
        <div className="enter-fade mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8" style={delay(afterLines + 0.35)}>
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
              onClick={() => scrollToSection("ax")}
              className="hidden shrink-0 flex-col items-center gap-3 text-mist transition-colors hover:text-paper md:flex"
              aria-label={language === "ko" ? "Scroll — 다음 섹션으로" : "Scroll to next section"}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{t.scroll}</span>
              <span className="relative block h-10 w-px overflow-hidden bg-border-strong" aria-hidden>
                <span className="scroll-line absolute inset-0 bg-paper" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
