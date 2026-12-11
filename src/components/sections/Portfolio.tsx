"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { projects } from "@/components/portfolio/meta";
import SectionHeader from "@/components/ui/SectionHeader";
import { MorphOrb, Reveal, useSectionProgress } from "@/components/ui/motion";
import { trackEvent } from "@/lib/analytics";

// 메인 페이지에 노출할 대표 프로젝트 — 데이터는 /portfolio 와 동일한 meta.ts 단일 소스
const featured = ["vocaro", "hospital-queue", "wine-importer", "payments", "ai-backend", "search"];

const content = {
  ko: {
    subtitle: "Selected Work",
    title: "데모가 아니라,",
    titleHighlight: "지금 돌아가는 서비스",
    description: "고객 프로젝트와 자체 서비스 — 직접 만들고 지금도 운영하는 실제 사례입니다",
    viewAll: "전체 포트폴리오 보기",
    live: "운영 중",
    enterpriseNote:
      "엔터프라이즈 기술 사례는 핵심 엔지니어가 기업 재직 중 수행한 프로젝트로, 코드는 해당 기업의 비공개 저장소에 있습니다. 상세 내용은 미팅에서 설명드립니다.",
  },
  en: {
    subtitle: "Selected Work",
    title: "Not demos —",
    titleHighlight: "services running today",
    description: "Client projects and in-house services — real work we built and still run",
    viewAll: "View Full Portfolio",
    live: "Live",
    enterpriseNote:
      "Enterprise engineering cases were delivered by our lead engineer while employed at the company; the code lives in that company's private repositories. Details can be discussed in a meeting.",
  },
};

// 운영 중 뱃지를 달 프로젝트 (period에 '운영 중'이 포함된 것과 동일하지만 명시적으로 관리)
const liveSlugs = new Set(["vocaro", "hospital-queue", "wine-importer"]);

export default function Portfolio() {
  const { language } = useLanguage();
  const t = content[language];
  const { ref, progress } = useSectionProgress<HTMLElement>();

  return (
    <section id="portfolio" ref={ref} className="relative overflow-hidden py-32">
      <MorphOrb size={460} parallax={progress} intensity={0.45} className="-right-[200px] top-[8%]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="03"
            eyebrow={t.subtitle}
            title={t.title}
            highlight={t.titleHighlight}
            description={t.description}
          />
          <Reveal className="shrink-0">
            <Link href="/portfolio/" className="link-sweep pb-1 text-base text-paper">
              {t.viewAll} →
            </Link>
          </Reveal>
        </div>

        {/* 사례 목록 — 큰 글자 행. 호버하면 행이 밀려 들어오고 왼쪽에 볼트 막대가 선다 */}
        <ul className="mt-14 border-b border-border">
          {featured.map((slug, i) => {
            const project = projects.find((p) => p.slug === slug);
            if (!project) return null;
            const copy = language === "en" ? project.en : project;
            return (
              <Reveal as="li" key={slug} delay={i * 0.05}>
                <Link
                  href={`/portfolio/${slug}/`}
                  onClick={() => trackEvent("select_content", { content_type: "portfolio", item_id: slug })}
                  className="group relative flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border px-1 py-7 transition-[padding,background-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:bg-surface sm:py-8 lg:grid lg:grid-cols-[56px_minmax(0,1.15fr)_minmax(0,1fr)_190px_28px] lg:gap-x-8 lg:hover:pl-6"
                >
                  <span
                    aria-hidden
                    className="absolute left-0 top-0 h-full w-[3px] origin-top scale-y-0 bg-volt transition-transform duration-500 group-hover:scale-y-100"
                  />
                  <span className="w-8 shrink-0 font-mono text-[13px] text-text-muted lg:w-auto">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-display text-[clamp(21px,2.4vw,30px)] font-bold leading-snug tracking-[-0.025em] text-paper transition-colors duration-300 group-hover:text-volt">
                      {copy.title}
                    </span>
                    {liveSlugs.has(slug) && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-volt/40 px-2 py-0.5 font-mono text-[11px] text-volt">
                        <span className="h-1.5 w-1.5 rounded-full bg-volt" aria-hidden />
                        {t.live}
                      </span>
                    )}
                  </span>
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden
                    className="arrow-nudge shrink-0 text-paper lg:order-last"
                  >
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                  <span className="basis-full pl-[52px] lg:contents">
                    <span className="block text-[15px] leading-relaxed text-mist">{copy.oneLiner}</span>
                    <span className="mt-2 block font-mono text-xs text-[#c9cdd8] lg:mt-0">{copy.industry}</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>

        <Reveal>
          <p className="mt-6 max-w-3xl text-[13px] leading-relaxed text-text-muted">{t.enterpriseNote}</p>
        </Reveal>
      </div>
    </section>
  );
}
