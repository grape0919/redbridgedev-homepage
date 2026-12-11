"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { EASE_SIGNAL, MorphOrb, Reveal, trackSpotlight, useSectionProgress } from "@/components/ui/motion";
import { trackEvent } from "@/lib/analytics";

/* 01 AX — 랜딩에서 AI 업무 자동화를 가장 먼저 보여 주는 섹션. 상세는 /ax/ 페이지.
   카피 규칙(CLAUDE.md "AX page"): 화자를 "한 팀"으로 부르지 않는다, 사례는 '재직 중 수행 경험' 배지,
   회사·제품명 없음, 확인된 수치(40분 → 3분대)만. */

const icons = {
  data: (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <ellipse cx="22" cy="11" rx="13" ry="5" />
      <path d="M9 11v10c0 2.8 5.8 5 13 5s13-2.2 13-5V11M9 21v10c0 2.8 5.8 5 13 5s13-2.2 13-5V21" />
    </svg>
  ),
  loop: (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M8 22a14 14 0 0 1 24-9.9L36 16M36 8v8h-8M36 22a14 14 0 0 1-24 9.9L8 28M8 36v-8h8" />
    </svg>
  ),
  code: (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <rect x="6" y="9" width="32" height="24" rx="4" />
      <path d="M14 38h16M16 19l-4 3 4 3M28 19l4 3-4 3M24 17l-4 10" />
    </svg>
  ),
};

const content = {
  ko: {
    eyebrow: "AX · AI 업무 자동화",
    title: "AI를 도입한 뒤, 실제 업무에서 쓰고 계신가요?",
    description:
      "데이터를 확인할 때마다 개발팀에 요청하거나, 여러 시스템에서 자료를 모으는 일을 반복하고 있다면 업무 흐름부터 살펴봅니다. 필요한 데이터를 연결하고, 담당자가 직접 사용할 수 있는 도구를 만듭니다.",
    pipeline: ["사내 DB · GA4", "MCP · API 연결", "AI 처리", "규칙 검증", "업무 도구"],
    cards: [
      {
        icon: icons.data,
        title: "사내 데이터와 AI 연결",
        description:
          "담당자가 필요한 데이터를 직접 확인할 수 있도록 사내 DB와 GA4 등 업무에 사용하는 데이터 소스를 AI 도구에 연결합니다.",
        tags: ["MCP · API", "업무별 조회 도구"],
      },
      {
        icon: icons.loop,
        title: "반복 업무 자동화",
        description:
          "자료 수집부터 정리와 검증까지, 사람이 반복해서 처리하는 과정을 업무 도구로 만듭니다. 기준이 명확한 계산과 검증은 정해진 규칙으로, 해석이나 요약이 필요한 부분에는 AI 적용을 검토합니다.",
        tags: ["문서 · 데이터 검증", "보고서 작성 보조"],
      },
      {
        icon: icons.code,
        title: "기존 서비스 AI 기능 연동",
        description:
          "AI 기능을 앱과 웹서비스에서 사용할 수 있도록 백엔드를 개발합니다. 응답 전달뿐 아니라 이력 저장과 오류 처리 등 실제 사용에 필요한 흐름을 함께 구성합니다.",
        tags: ["긴 응답 전달", "이력 · 오류 관리"],
      },
    ],
    proofBadge: "재직 중 수행 경험 · 감사 문서 검증 자동화",
    proofFrom: "40분",
    proofTo: "3분대",
    proofText: "문서 100건의 합계 검증 시간을 줄였습니다. 도구는 이후 제품으로 출시됐습니다.",
    proofCta: "AI 업무 자동화 자세히 보기",
  },
  en: {
    eyebrow: "AX · AI WORKFLOW AUTOMATION",
    title: "You adopted AI — is it actually used in daily work?",
    description:
      "If you ask developers every time you need data, or keep collecting files from several systems, we start by looking at the workflow. We connect the data you need and build tools your team can use directly.",
    pipeline: ["Internal DB · GA4", "MCP · API", "AI processing", "Rule checks", "Work tools"],
    cards: [
      {
        icon: icons.data,
        title: "Connect internal data to AI",
        description:
          "We connect the data sources you work with — internal databases, GA4 and more — to AI tools, so staff can check the data they need themselves.",
        tags: ["MCP · API", "Per-task query tools"],
      },
      {
        icon: icons.loop,
        title: "Automate repetitive work",
        description:
          "From collecting to organizing and verifying data, we turn repeated manual steps into work tools. Clear-cut calculations and checks run on fixed rules; AI is considered where interpretation or summaries are needed.",
        tags: ["Document & data checks", "Report assistance"],
      },
      {
        icon: icons.code,
        title: "Add AI to existing services",
        description:
          "We build the backend that lets your apps and web services use AI — not only delivering responses, but storing history and handling errors the way real use requires.",
        tags: ["Long responses", "History & errors"],
      },
    ],
    proofBadge: "Experience while employed · Audit document checks",
    proofFrom: "40 min",
    proofTo: "~3 min",
    proofText: "Cut the total-check time for 100 documents. The tool later shipped as a product.",
    proofCta: "See AI workflow automation",
  },
};

const marqueeWords = ["AI WORKFLOW AUTOMATION", "DATA × AI", "WEB SERVICES", "MVP", "SYSTEM INTEGRATION"];

export default function AX() {
  const { language } = useLanguage();
  const t = content[language];
  const { ref, progress } = useSectionProgress<HTMLElement>();

  return (
    <section id="ax" ref={ref} className="relative overflow-hidden pb-32">
      {/* 흐르는 키워드 띠 — 실선 글자와 윤곽선 글자가 번갈아 지나간다 */}
      <div aria-hidden className="overflow-hidden border-y border-border py-7 whitespace-nowrap">
        <div className="marquee-track inline-flex gap-12 font-display text-[clamp(36px,5vw,64px)] font-bold tracking-[-0.03em]">
          {[0, 1].map((copy) =>
            marqueeWords.map((word, i) => (
              <span key={`${copy}-${word}`} className="inline-flex items-center gap-12">
                <span className={i % 2 === 1 ? "text-outline text-[#6b7183]" : "text-paper"}>{word}</span>
                <span className="text-volt">/</span>
              </span>
            ))
          )}
        </div>
      </div>

      <MorphOrb size={520} parallax={progress} intensity={0.55} className="-left-[220px] top-[30%]" />

      <div className="relative mx-auto max-w-7xl px-4 pt-32 sm:px-6 lg:px-8">
        <SectionHeader index="01" eyebrow={t.eyebrow} title={t.title} description={t.description} split />

        {/* AX 파이프라인 — 데이터가 AI를 거쳐 업무 도구에 닿는 흐름. 신호 점이 계속 지나간다 */}
        <Reveal className="mt-16">
          <div className="rounded-3xl border border-border bg-surface px-6 py-7 sm:px-10">
            <div className="flex justify-between font-mono text-xs tracking-[0.08em] text-text-muted">
              <span>AX PIPELINE</span>
              <span className="flex items-center gap-2 text-volt">
                <span className="relative h-1.5 w-1.5" aria-hidden>
                  <span className="absolute inset-0 rounded-full bg-volt" />
                  <span className="signal-ping absolute inset-0 rounded-full bg-volt" />
                </span>
                LIVE
              </span>
            </div>
            <div className="relative mx-2 mt-8 h-0.5 bg-border-strong">
              <span
                aria-hidden
                className="signal-flow absolute -top-[3px] -ml-6 h-2 w-12 rounded-full bg-gradient-to-r from-volt/0 to-volt"
              />
              <ol className="absolute inset-x-0 -top-[6px] flex justify-between">
                {t.pipeline.map((label, i) => (
                  <li key={label} className="relative">
                    <span
                      className={`block h-3.5 w-3.5 rounded-full border-2 ${
                        i === 2
                          ? "border-ion bg-ion"
                          : i === t.pipeline.length - 1
                          ? "border-volt bg-volt"
                          : "border-volt bg-ink"
                      }`}
                    />
                    <span className="sr-only">{label}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div aria-hidden className="mt-6 grid grid-cols-5 gap-2 text-[12px] leading-snug text-[#c9cdd8] sm:text-sm">
              {t.pipeline.map((label, i) => (
                <span
                  key={label}
                  className={i === 0 ? "text-left" : i === t.pipeline.length - 1 ? "text-right" : "text-center"}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {t.cards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.08} className="h-full">
              <div
                onPointerMove={trackSpotlight}
                className="glass-panel spotlight flex h-full flex-col rounded-3xl p-8"
              >
                <div className="flex items-start justify-between">
                  <span className="text-volt">{card.icon}</span>
                  <span className="font-mono text-xs text-text-muted">AX/0{i + 1}</span>
                </div>
                <h3 className="mt-9 font-display text-2xl font-bold tracking-[-0.02em] text-paper">{card.title}</h3>
                <p className="mt-3.5 text-[15px] leading-[1.75] text-mist">{card.description}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-6 font-mono text-xs text-[#c9cdd8]">
                  {card.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-border-strong px-2.5 py-1.5">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* 사례 수치 — 볼트 면. 화살표가 화면에 들어올 때 그려진다 */}
        <Reveal className="mt-4">
          <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-volt p-8 text-ink sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div aria-hidden className="orb-outline absolute -right-20 -top-28 h-96 w-96 border border-ink/25" />
            <div className="relative">
              <span className="inline-block rounded-full border border-ink px-3 py-1.5 font-mono text-xs tracking-[0.04em]">
                {t.proofBadge}
              </span>
              <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-display text-[clamp(52px,7vw,96px)] font-bold leading-none tracking-[-0.05em]">
                <span>{t.proofFrom}</span>
                <svg width="64" height="36" viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden>
                  <motion.path
                    d="M2 18h56M44 4l14 14-14 14"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.3, ease: EASE_SIGNAL }}
                  />
                </svg>
                <span>{t.proofTo}</span>
              </p>
              <p className="mt-4 max-w-xl text-[17px] leading-relaxed">{t.proofText}</p>
            </div>
            <a
              href="/ax/"
              onClick={() => trackEvent("cta_click", { location: "ax_section", label: "ax_page" })}
              className="group relative inline-flex min-h-14 shrink-0 items-center justify-center gap-2.5 rounded-full bg-ink px-7 font-semibold text-paper transition-transform duration-300 hover:-translate-y-0.5"
            >
              {t.proofCta}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="arrow-nudge">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
