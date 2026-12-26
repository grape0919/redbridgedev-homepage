"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { EASE_SIGNAL, Reveal } from "@/components/ui/motion";

interface FAQEntry {
  question: string;
  answer: string;
  /** 답변 아래에 붙는 더 읽을거리 링크 (가이드 등) */
  link?: { href: string; label: string };
}

const faqData: Record<"ko" | "en", FAQEntry[]> = {
  ko: [
    {
      question: "어떤 프로젝트를 맡길 수 있나요?",
      answer:
        "홈페이지·브랜드 사이트, 회원·결제가 들어가는 웹서비스와 SaaS, MVP, 예약·대기열 같은 업무 시스템, 결제·본인인증·AI 기능 연동을 맡습니다. 기획이 정리되지 않은 단계여도 괜찮습니다. 디자인은 협력 디자이너와 함께 진행하거나 보유하신 시안을 그대로 구현합니다.",
      link: { href: "/portfolio/", label: "실제 프로젝트 사례 보기" },
    },
    {
      question: "개발 비용은 어떻게 산정되나요?",
      answer:
        "프로젝트의 범위, 복잡도, 개발 기간에 따라 산정합니다. 무료 상담에서 대략적인 예산 범위를 먼저 확인하실 수 있고, 요구사항을 정리한 뒤에는 산정 근거가 담긴 견적서를 드립니다.",
      link: { href: "/guides/outsourcing-cost/", label: "외주 개발 비용 가이드 읽기" },
    },
    {
      question: "개발 기간은 얼마나 걸리나요?",
      answer:
        "프로젝트 규모에 따라 2주에서 3개월 정도 소요됩니다. 상담 → 기획·설계 → 디자인 → 개발 → 테스트 → 배포 순으로 진행하며, 단계마다 진행 상황을 공유하고 피드백을 반영합니다.",
      link: { href: "/guides/mvp-development/", label: "MVP 개발 기간과 프로세스 읽기" },
    },
    {
      question: "유지보수는 어떻게 지원되나요?",
      answer:
        "프로젝트 완료 후 1~3개월의 무상 유지보수 기간을 제공합니다. 이후에는 월정액 또는 건별 유지보수 계약으로 지속적인 지원이 가능합니다. 긴급 이슈는 24시간 내 대응을 원칙으로 합니다.",
      link: { href: "/guides/maintenance-contract/", label: "유지보수 계약 가이드 읽기" },
    },
    {
      question: "어떤 기술 스택을 사용하나요?",
      answer:
        "프론트엔드는 Next.js·React(TypeScript), 백엔드는 Python(FastAPI)과 Supabase·PostgreSQL·MySQL, 모바일 앱은 Flutter를 주로 사용합니다. 프로젝트 성격과 운영 비용에 맞춰 선택하며, 이미 사용 중인 기술이 있다면 그에 맞춥니다.",
    },
    {
      question: "기존 시스템과 연동이 가능한가요?",
      answer:
        "네, 가능합니다. REST API와 웹훅으로 기존 시스템과 연동하며, 결제(PG), 휴대폰 본인인증, 문자 발송, 검색 엔진 연동을 실제 서비스에서 구축·운영한 경험이 있습니다. 토스페이먼츠 협력사로서 가맹 신청 안내부터 결제 연동까지 함께 진행합니다.",
    },
    {
      question: "프로젝트 진행 중 요구사항 변경이 가능한가요?",
      answer:
        "가능합니다. 주 단위로 진행 상황을 공유하며 우선순위를 함께 조정합니다. 다만 범위가 크게 바뀌는 변경은 일정과 비용에 영향을 줄 수 있어 사전에 협의합니다.",
    },
    {
      question: "개인 개발자(프리랜서)에게 맡기는 것과 무엇이 다른가요?",
      answer:
        "기획·디자인·개발·배포·운영을 한 팀이 책임지고, 진행 과정과 산출물을 문서로 남깁니다. 담당자 한 사람의 사정에 프로젝트가 멈추지 않도록 운영 절차와 인수인계 자료까지 함께 납품합니다.",
      link: { href: "/guides/freelancer-vs-agency/", label: "프리랜서 vs 에이전시 비교 읽기" },
    },
  ],
  en: [
    {
      question: "What kinds of projects do you take on?",
      answer:
        "Websites and brand sites, web services and SaaS with accounts and payments, MVPs, business systems such as reservations and queues, and integrations for payments, identity verification, and AI features. It's fine if your plan isn't fully formed yet. For design, we work with partner designers or build from the mockups you already have.",
      link: { href: "/portfolio/", label: "See real project cases" },
    },
    {
      question: "How is the development cost calculated?",
      answer:
        "Cost depends on scope, complexity, and timeline. A free consultation gives you a rough budget range first; once requirements are organized, you receive a quote that shows how it was calculated.",
      link: { href: "/guides/outsourcing-cost/", label: "Read the cost guide (Korean)" },
    },
    {
      question: "How long does development take?",
      answer:
        "Typically two weeks to three months depending on scale. We move through consultation → planning → design → development → testing → deployment, sharing progress and applying feedback at each stage.",
      link: { href: "/guides/mvp-development/", label: "Read the MVP timeline guide (Korean)" },
    },
    {
      question: "How is maintenance supported?",
      answer:
        "We provide 1–3 months of free maintenance after completion. After that, ongoing support is available through monthly or per-case contracts. Urgent issues are answered within 24 hours.",
      link: { href: "/guides/maintenance-contract/", label: "Read the maintenance guide (Korean)" },
    },
    {
      question: "What technology stack do you use?",
      answer:
        "Mainly Next.js and React (TypeScript) on the frontend, Python (FastAPI) with Supabase, PostgreSQL, or MySQL on the backend, and Flutter for mobile apps. We choose based on the project and its running costs, and adapt to technology you already use.",
    },
    {
      question: "Is integration with existing systems possible?",
      answer:
        "Yes. We integrate through REST APIs and webhooks, and have built and operated payment gateway, phone identity verification, SMS, and search engine integrations in production services.",
    },
    {
      question: "Can requirements be changed during the project?",
      answer:
        "Yes. We share progress weekly and adjust priorities together. Changes that significantly alter the scope can affect schedule and cost, so we agree on those in advance.",
    },
    {
      question: "How is this different from hiring a freelancer?",
      answer:
        "One team owns planning, design, development, deployment, and operations, and documents the process and deliverables. We also hand over operating procedures and transition materials so the project never depends on a single person's availability.",
      link: { href: "/guides/freelancer-vs-agency/", label: "Read freelancer vs agency (Korean)" },
    },
  ],
};

interface FAQItemProps {
  faq: FAQEntry;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}

/* 질문 한 줄 — 열리면 + 아이콘이 45° 돌아 ×가 되고, 답변이 높이째 펼쳐진다 */
function FAQItem({ faq, index, isOpen, onToggle }: FAQItemProps) {
  const panelId = `faq-panel-${index}`;
  const buttonId = `faq-button-${index}`;
  return (
    <div className="border-t border-border">
      <h3>
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="group flex min-h-[76px] w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span className="flex items-baseline gap-4">
            <span className="font-mono text-xs text-text-muted">{String(index + 1).padStart(2, "0")}</span>
            <span
              className={`text-[17px] font-semibold leading-snug transition-colors duration-300 sm:text-[19px] ${
                isOpen ? "text-volt" : "text-paper group-hover:text-volt"
              }`}
            >
              {faq.question}
            </span>
          </span>
          <motion.span
            aria-hidden
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.35, ease: EASE_SIGNAL }}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
              isOpen ? "border-volt bg-volt text-ink" : "border-border-strong text-paper group-hover:border-volt"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_SIGNAL }}
            className="overflow-hidden"
          >
            <div className="pb-7 pl-9 pr-4 sm:pr-16">
              <p className="text-base leading-[1.8] text-mist">{faq.answer}</p>
              {faq.link && (
                <Link
                  href={faq.link.href}
                  className="link-sweep mt-4 inline-flex items-center gap-1.5 pb-0.5 text-sm font-medium text-volt"
                >
                  {faq.link.label}
                  <span aria-hidden>→</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const content = {
  ko: {
    subtitle: "FAQ",
    title: "자주 묻는",
    titleHighlight: "질문",
    description: "프로젝트 진행에 대해 궁금하신 점을 확인하세요",
    moreQuestions: "더 궁금한 점이 있으신가요?",
    contactUs: "문의하기",
  },
  en: {
    subtitle: "FAQ",
    title: "Frequently Asked",
    titleHighlight: "Questions",
    description: "Find answers to common questions about our projects",
    moreQuestions: "Have more questions?",
    contactUs: "Contact Us",
  },
};

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { language } = useLanguage();
  const faqs = faqData[language];
  const t = content[language];

  return (
    <section id="faq" className="relative py-32">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader
            index="06"
            eyebrow={t.subtitle}
            title={t.title}
            highlight={t.titleHighlight}
            description={t.description}
          />
          <Reveal delay={0.2} className="mt-10">
            <p className="text-sm text-text-muted">{t.moreQuestions}</p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-secondary mt-3 px-6 text-[15px]"
            >
              {t.contactUs}
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="border-b border-border">
            {faqs.map((faq, index) => (
              <FAQItem
                key={faq.question}
                faq={faq}
                index={index}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
