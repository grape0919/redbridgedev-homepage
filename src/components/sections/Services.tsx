"use client";

import {
  RbdServiceWeb,
  RbdServiceApp,
  RbdServiceBackend,
  RbdServiceDatabase,
  RbdServiceSolution,
} from "@/components/icons/rbd-icons";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { Reveal, trackSpotlight } from "@/components/ui/motion";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";


interface ServiceCard {
  icon: typeof RbdServiceWeb;
  title: string;
  description: string;
  features: string[];
  /** 대응하는 포트폴리오 사례 */
  caseSlug: string;
  caseLabel: string;
  /** 카드 번호 옆에 붙는 표기 (예: 토스페이먼츠 협력사) */
  badge?: string;
}

// 실제로 만들어 운영해 본 영역만 서비스로 내건다. 각 카드는 대응하는 포트폴리오 사례로 연결된다.
// AI 업무 자동화는 바로 위 01 AX 섹션이 따로 다룬다.
const servicesData: Record<"ko" | "en", ServiceCard[]> = {
  ko: [
    {
      icon: RbdServiceWeb,
      title: "홈페이지 · 브랜드 사이트",
      description:
        "회사 소개, 브랜드, 제품 카탈로그 사이트를 디자인 구현부터 운영자 관리 화면까지 만듭니다.",
      features: [
        "반응형 디자인 구현",
        "운영자용 콘텐츠 관리(CMS)",
        "검색 노출(SEO) 설정",
        "다국어 · 다크모드",
      ],
      caseSlug: "wine-importer",
      caseLabel: "와인 수입사 브랜드 사이트",
    },
    {
      icon: RbdServiceSolution,
      title: "웹서비스 · SaaS",
      description:
        "회원·결제·구독이 들어가는 웹서비스를 기획 단계부터 출시 후 운영까지 함께합니다.",
      features: [
        "회원가입 · 소셜 로그인",
        "정기결제 · 구독 관리",
        "관리자 화면 · 통계",
        "웹 + 앱 동시 서비스",
      ],
      caseSlug: "vocaro",
      caseLabel: "영어 학습 SaaS",
    },
    {
      icon: RbdServiceApp,
      title: "MVP 개발",
      description:
        "아이디어를 가장 빨리 검증할 수 있는 범위로 좁혀, 실제로 동작하는 첫 버전을 만듭니다.",
      features: [
        "핵심 기능 범위 설계",
        "웹 · 모바일 앱(Flutter)",
        "빠른 출시와 피드백 반영",
        "출시 후 확장 가능한 구조",
      ],
      caseSlug: "petblood",
      caseLabel: "AI 리포트 MVP",
    },
    {
      icon: RbdServiceDatabase,
      title: "업무 시스템",
      description:
        "예약, 대기열, 재고, 정산처럼 현장에서 손으로 하던 업무를 웹 시스템으로 바꿉니다.",
      features: [
        "현장 맞춤 업무 흐름 설계",
        "문자 · 알림 자동화",
        "관리자 대시보드",
        "자동 배포 · 백업",
      ],
      caseSlug: "hospital-queue",
      caseLabel: "병원 대기열 관리 시스템",
    },
    {
      icon: RbdServiceBackend,
      title: "결제 · 인증 · 백엔드",
      description:
        "결제, 본인인증, 검색처럼 실수가 허용되지 않는 서버 기능을 설계하고 연동합니다.",
      features: [
        "PG 결제 · 간편결제 연동",
        "휴대폰 본인인증",
        "검색 · 추천 엔진",
        "기존 시스템 API 연동",
      ],
      caseSlug: "payments",
      caseLabel: "QR 간편결제 시스템",
      badge: "토스페이먼츠 협력사",
    },
  ],
  en: [
    {
      icon: RbdServiceWeb,
      title: "Websites & Brand Sites",
      description:
        "Company, brand, and catalog sites — from design implementation to an admin the owner can run.",
      features: [
        "Responsive design build",
        "Owner-managed content (CMS)",
        "Search visibility (SEO)",
        "Multilingual · dark mode",
      ],
      caseSlug: "wine-importer",
      caseLabel: "Wine importer brand site",
    },
    {
      icon: RbdServiceSolution,
      title: "Web Services & SaaS",
      description:
        "Web services with accounts, payments, and subscriptions — from planning through post-launch operations.",
      features: [
        "Sign-up · social login",
        "Recurring billing · subscriptions",
        "Admin screens · analytics",
        "Web + app from one codebase",
      ],
      caseSlug: "vocaro",
      caseLabel: "English learning SaaS",
    },
    {
      icon: RbdServiceApp,
      title: "MVP Development",
      description:
        "We narrow your idea to the fastest testable scope and ship a first version that actually works.",
      features: [
        "Core feature scoping",
        "Web · mobile app (Flutter)",
        "Fast launch and iteration",
        "A structure that scales after launch",
      ],
      caseSlug: "petblood",
      caseLabel: "AI report MVP",
    },
    {
      icon: RbdServiceDatabase,
      title: "Business Systems",
      description:
        "Reservations, queues, inventory, settlements — we turn manual on-site work into web systems.",
      features: [
        "Workflow design for your operation",
        "SMS · notification automation",
        "Admin dashboards",
        "Automated deploys · backups",
      ],
      caseSlug: "hospital-queue",
      caseLabel: "Hospital queue system",
    },
    {
      icon: RbdServiceBackend,
      title: "Payments · Identity · Backend",
      description:
        "Payments, identity verification, search — server features where mistakes aren't an option.",
      features: [
        "Payment gateway integration",
        "Phone identity verification",
        "Search · recommendation engines",
        "API integration with existing systems",
      ],
      caseSlug: "payments",
      caseLabel: "QR payment system",
      badge: "Toss Payments partner",
    },
  ],
};

const content = {
  ko: {
    subtitle: "Our Services",
    title: "무엇을",
    titleHighlight: "만드나요",
    description:
      "회사 소개를 위한 홈페이지, 실제 기능을 검증할 웹서비스, 반복 업무를 줄이는 자동화 도구까지. 목적과 현재 업무 방식에 맞춰 필요한 범위를 함께 정합니다.",
    relatedCase: "관련 사례",
    ctaQuestion: "어떤 방식이 맞을지 아직 모르겠다면, 상황부터 들려주세요",
    ctaButton: "무료 상담 받기",
  },
  en: {
    subtitle: "Our Services",
    title: "What We",
    titleHighlight: "Build",
    description:
      "A website to introduce your company, a web service to validate real features, or a tool that removes repetitive work. We scope it together around your goal and how you work today.",
    relatedCase: "Case study",
    ctaQuestion: "Not sure which fits? Tell us your situation first",
    ctaButton: "Get Free Consultation",
  },
};

export default function Services() {
  const { language } = useLanguage();
  const t = content[language];
  const services = servicesData[language];

  return (
    <section id="services" className="relative py-32">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="02"
          eyebrow={t.subtitle}
          title={t.title}
          highlight={t.titleHighlight}
          description={t.description}
        />

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.title} delay={(i % 3) * 0.08} className="h-full">
              <Link
                href={`/portfolio/${service.caseSlug}/`}
                onClick={() =>
                  trackEvent("select_content", {
                    content_type: "service_case",
                    item_id: service.caseSlug,
                  })
                }
                onPointerMove={trackSpotlight}
                className="glass-panel spotlight group flex h-full min-h-[360px] flex-col rounded-3xl p-8"
              >
                <div className="flex items-start justify-between">
                  <service.icon className="h-11 w-11 text-paper" aria-hidden />
                  <span className="flex items-center gap-2 font-mono text-xs text-text-muted">
                    {service.badge && (
                      <span className="rounded-full border border-border-strong px-2.5 py-1 text-paper">
                        {service.badge}
                      </span>
                    )}
                    S/0{i + 1}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-[22px] font-bold tracking-[-0.02em] text-paper">
                  {service.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.75] text-mist">{service.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2 font-mono text-xs text-[#c9cdd8]">
                  {service.features.map((feature) => (
                    <li key={feature} className="rounded-full border border-border-strong px-2.5 py-1.5">
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-5 text-sm">
                  <span className="text-text-muted">{t.relatedCase}</span>
                  <span className="flex items-center gap-1.5 text-volt">
                    {service.caseLabel}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="arrow-nudge">
                      <path d="M7 17L17 7M8 7h9v9" />
                    </svg>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}

          {/* 아직 방향을 못 정한 방문자를 위한 여섯 번째 칸 — 점선 카드, 호버하면 테두리가 볼트로 */}
          <Reveal delay={0.16} className="h-full">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                trackEvent("cta_click", { location: "services", label: "consult" });
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group flex h-full min-h-[360px] flex-col justify-between rounded-3xl border border-dashed border-[#3a4050] p-8 transition-colors duration-300 hover:border-volt"
            >
              <span className="font-mono text-xs tracking-[0.08em] text-text-muted">NOT SURE YET?</span>
              <p className="font-display text-2xl font-bold leading-[1.45] tracking-[-0.02em] text-paper">
                {t.ctaQuestion}
              </p>
              <span className="flex items-center gap-2 font-semibold text-volt">
                {t.ctaButton}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="arrow-nudge">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
