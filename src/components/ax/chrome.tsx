"use client";

import { useState, type ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { PortfolioShell } from "@/components/portfolio/ui";
import { trackEvent } from "@/lib/analytics";
import { openChannelTalkWithMessage } from "@/components/ui/ChannelTalk";

/* AX(/ax/) 페이지의 클라이언트 셸 — 서브페이지 공용 헤더·푸터를 쓴다 (채널톡은 루트 레이아웃이 띄운다).
   본문은 한국어 전용이라 EN 모드에서는 안내 문구만 노출한다. */

type NavLink = { href: string; label: string };

const navLabels: Record<"ko" | "en", NavLink[]> = {
  ko: [
    { href: "/ax/", label: "AI 업무 자동화" },
    { href: "/portfolio/", label: "포트폴리오" },
    { href: "/#contact", label: "문의" },
  ],
  en: [
    { href: "/ax/", label: "AI Automation" },
    { href: "/portfolio/", label: "Portfolio" },
    { href: "/#contact", label: "Contact" },
  ],
};

/** @param nav 헤더 링크를 바꿀 때만 넘긴다 (결제 도입 페이지) */
export function AxChrome({ children, nav }: { children: ReactNode; nav?: Record<"ko" | "en", NavLink[]> }) {
  const { language } = useLanguage();
  return (
    <PortfolioShell navLinks={(nav ?? navLabels)[language]}>
      {language === "en" && (
        <p className="mb-8 rounded-2xl border border-red-900/40 bg-red-950/20 px-4 py-3 text-sm text-red-400">
          This page is currently available in Korean only.
        </p>
      )}
      {children}
    </PortfolioShell>
  );
}

/* 상담 초안 — AX 페이지에서 들어온 문의임을 머리말로 구분하고, 안내 항목을 미리 채운다.
   초기 상담에서는 민감한 자료를 받지 않는다. */
export const AX_INQUIRY_DRAFT = [
  "[AI 업무 자동화 문의]",
  "1. 반복하는 업무와 담당 부서: ",
  "2. 사용 중인 프로그램이나 데이터: ",
  "3. 현재 처리 방식과 대략적인 소요 시간: ",
  "4. 희망 일정과 예산: ",
  "",
  "※ 비밀번호, API 키, 실제 개인정보는 적지 말아 주세요.",
].join("\n");

/** 상담 초안 묶음 — 페이지마다 머리말·항목·분류가 다르다 */
export type ConsultDraft = { subject: string; body: string; projectType: string };

const AX_DRAFT: ConsultDraft = { subject: "[AI 업무 자동화 문의]", body: AX_INQUIRY_DRAFT, projectType: "ax" };

const mailto = (d: ConsultDraft) =>
  `mailto:contact@redbridgedev.ai.kr?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;

/** 채널톡을 상담 초안과 함께 연다. 채팅이 실제로 준비돼야 열고, 연결하지 못하면 버튼 아래에 대체 경로를 보여 준다.
    (예전에는 SDK 임시 함수만 있어도 열린 것으로 봐서, 채널톡이 막힌 환경에서도 메일로 넘어가지 않았다 — 2026-12-12 검토) */
export function AxConsultButton({
  label,
  location,
  className = "btn-primary px-7 py-3.5",
  draft = AX_DRAFT,
}: {
  label: string;
  location: string;
  className?: string;
  draft?: ConsultDraft;
}) {
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const [copied, setCopied] = useState<"" | "done" | "fail">("");

  const open = async () => {
    trackEvent("cta_click", { location, label: `${draft.projectType}_consult` });
    if (state === "failed") trackEvent("contact_fallback", { method: "retry", location });
    setState("loading");
    setCopied("");
    const ok = await openChannelTalkWithMessage(draft.body, { location, project_type: draft.projectType });
    setState(ok ? "idle" : "failed");
  };

  const copy = async () => {
    trackEvent("contact_fallback", { method: "copy", location });
    try {
      await navigator.clipboard.writeText(draft.body);
      setCopied("done");
    } catch {
      setCopied("fail");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={open} disabled={state === "loading"} aria-busy={state === "loading"} className={className}>
        {state === "failed" ? "채팅 다시 열기" : state === "loading" ? "채팅 연결 중..." : label}
        <span aria-hidden>→</span>
      </button>
      {state === "failed" && (
        <div role="alert" className="max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
          <p>채팅창을 열지 못했습니다. 상담 항목을 메일로 보내거나 복사해 다른 곳에 붙여 넣어 주세요.</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <a
              href={mailto(draft)}
              onClick={() => trackEvent("contact_fallback", { method: "email", location })}
              className="font-medium text-red-500 underline underline-offset-2"
            >
              이메일로 보내기
            </a>
            <button type="button" onClick={copy} className="font-medium text-red-500 underline underline-offset-2">
              상담 항목 복사
            </button>
          </p>
          {copied && <p role="status" className="mt-1">{copied === "done" ? "복사했습니다." : "복사하지 못했습니다. 이메일로 보내기를 이용해 주세요."}</p>}
        </div>
      )}
    </div>
  );
}

export function AxMailLink({
  children,
  draft = AX_DRAFT,
  location = "ax_consult",
}: {
  children: ReactNode;
  draft?: ConsultDraft;
  location?: string;
}) {
  return (
    <a
      href={mailto(draft)}
      onClick={() => trackEvent("email_click", { location, project_type: draft.projectType })}
      className="font-medium text-red-500 underline underline-offset-2 hover:text-red-400 transition-colors"
    >
      {children}
    </a>
  );
}
