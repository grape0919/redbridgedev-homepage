"use client";

import { useState } from "react";
import {
  Envelope,
  Phone,
  MapPin,
  ChatCircle,
  PaperPlaneTilt,
  CheckCircle,
  WarningCircle,
  CircleNotch,
} from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { MorphOrb, Reveal } from "@/components/ui/motion";

import { openChannelTalk, openChannelTalkWithMessage } from "@/components/ui/ChannelTalk";
import { trackEvent } from "@/lib/analytics";

const contactInfoData = {
  ko: [
    {
      icon: Envelope,
      label: "이메일",
      value: "contact@redbridgedev.ai.kr",
      href: "mailto:contact@redbridgedev.ai.kr",
    },
    {
      icon: Phone,
      label: "전화",
      value: "010-2896-5049",
      href: "tel:010-2896-5049",
    },
    {
      icon: MapPin,
      label: "주소",
      value: "경기도 안산시 상록구",
      href: "",
    },
  ],
  en: [
    {
      icon: Envelope,
      label: "Email",
      value: "contact@redbridgedev.ai.kr",
      href: "mailto:contact@redbridgedev.ai.kr",
    },
    {
      icon: Phone,
      label: "Phone",
      value: "+82-10-2896-5049",
      href: "tel:010-2896-5049",
    },
    {
      icon: MapPin,
      label: "Address",
      value: "Sangnok-gu, Ansan-si, Gyeonggi-do, Korea",
      href: "",
    },
  ],
};

const content = {
  ko: {
    subtitle: "Contact",
    title: "새 프로젝트든, 반복 업무든",
    titleHighlight: "알려주세요",
    description: "새 프로젝트든, 줄이고 싶은 반복 업무든 편하게 알려주세요. 기획서가 없어도 괜찮습니다",
    contactTitle: "연락처",
    quickContact: "빠른 연락",
    kakaoButton: "카카오톡 채널 문의",
    chatButton: "실시간 채팅 시작",
    businessHours: "운영 시간",
    weekdays: "평일",
    lunchTime: "점심시간",
    urgentNotice: "* 긴급 문의는 실시간 채팅을 이용해주세요",
    form: {
      name: "이름",
      email: "이메일",
      company: "회사명",
      companyPlaceholder: "회사명 (선택사항)",
      projectType: "프로젝트 유형",
      budget: "예상 예산",
      message: "프로젝트 설명",
      messagePlaceholder: "프로젝트에 대해 자세히 알려주세요. (기능, 일정, 특별 요구사항 등)",
      namePlaceholder: "홍길동",
      selectPlaceholder: "선택해주세요",
      projectTypes: {
        web: "홈페이지 · 브랜드 사이트",
        app: "웹서비스 · 앱 · MVP",
        solution: "업무 시스템",
        consulting: "결제 · 인증 · 백엔드",
        ax: "AI 업무 자동화 · 시스템 연동",
        other: "기타 / 아직 잘 모르겠어요",
      },
      budgets: {
        under1000: "1,000만원 미만",
        "1000-3000": "1,000만원 - 3,000만원",
        "3000-5000": "3,000만원 - 5,000만원",
        "5000-1억": "5,000만원 - 1억원",
        over1억: "1억원 이상",
        미정: "미정",
      },
    },
    submit: {
      idle: "문의 보내기",
      loading: "전송 중...",
      success: "채팅창에서 전송 버튼을 눌러주세요",
      error: "오류 발생. 다시 시도해주세요.",
      sentHint: "작성하신 내용이 실시간 채팅창에 입력되었습니다. 전송 버튼만 누르면 접수됩니다.",
      emailInstead: "채팅창이 열리지 않나요? 이메일로 보내기",
      consent: "문의를 보내면 상담 목적의 개인정보(이름·이메일·회사명) 수집·이용에 동의하는 것으로 봅니다.",
      consentLink: "개인정보처리방침",
      editAgain: "내용 수정하기",
    },
    chat: {
      title: "RED BRIDGE DEV",
      responseTime: "보통 몇 분 내 응답",
      placeholder: "메시지를 입력하세요...",
      initialMessage: "안녕하세요! RED BRIDGE DEV입니다. 프로젝트 문의나 궁금한 점이 있으시면 말씀해 주세요!",
      botResponses: [
        "감사합니다! 담당자가 확인 후 빠른 시일 내에 연락드리겠습니다.",
        "네, 해당 내용 확인했습니다. 구체적인 프로젝트 일정이나 예산이 있으시다면 알려주세요!",
        "좋은 질문이네요! 해당 기술에 대해서는 풍부한 경험이 있습니다. 더 자세한 상담을 원하시면 이메일이나 전화로 연락 부탁드립니다.",
        "프로젝트 규모에 따라 다르지만, 일반적으로 2-4주 내에 시작 가능합니다.",
      ],
    },
  },
  en: {
    subtitle: "Contact",
    title: "A new project or repetitive work —",
    titleHighlight: "tell us",
    description: "A new project or repetitive work you want to cut down — tell us about it. No spec required",
    contactTitle: "Contact",
    quickContact: "Quick Contact",
    kakaoButton: "KakaoTalk Channel",
    chatButton: "Start Live Chat",
    businessHours: "Business Hours",
    weekdays: "Weekdays",
    lunchTime: "Lunch Break",
    urgentNotice: "* For urgent inquiries, please use live chat",
    form: {
      name: "Name",
      email: "Email",
      company: "Company",
      companyPlaceholder: "Company Name (Optional)",
      projectType: "Project Type",
      budget: "Estimated Budget",
      message: "Project Description",
      messagePlaceholder: "Tell us about your project in detail. (Features, timeline, special requirements, etc.)",
      namePlaceholder: "John Doe",
      selectPlaceholder: "Please select",
      projectTypes: {
        web: "Website · Brand Site",
        app: "Web Service · App · MVP",
        solution: "Business System",
        consulting: "Payments · Identity · Backend",
        ax: "AI Workflow Automation & Integration",
        other: "Other / Not sure yet",
      },
      budgets: {
        under1000: "Under $10K",
        "1000-3000": "$10K - $30K",
        "3000-5000": "$30K - $50K",
        "5000-1억": "$50K - $100K",
        over1억: "Over $100K",
        미정: "TBD",
      },
    },
    submit: {
      idle: "Send Inquiry",
      loading: "Sending...",
      success: "Press send in the chat window",
      error: "Error occurred. Please try again.",
      sentHint: "Your inquiry has been filled into the live chat. Just press send to submit it.",
      emailInstead: "Chat didn't open? Send by email instead",
      consent: "By sending an inquiry you agree to the collection and use of your name, email, and company for consultation purposes.",
      consentLink: "Privacy Policy",
      editAgain: "Edit inquiry",
    },
    chat: {
      title: "RED BRIDGE DEV",
      responseTime: "Usually responds in a few minutes",
      placeholder: "Type a message...",
      initialMessage: "Hello! This is RED BRIDGE DEV. Feel free to ask about your project or any questions!",
      botResponses: [
        "Thank you! Our team will review and get back to you shortly.",
        "Got it! If you have specific project timeline or budget in mind, please let us know!",
        "Great question! We have extensive experience with that technology. For a detailed consultation, please contact us via email or phone.",
        "Depending on the project scope, we can typically start within 2-4 weeks.",
      ],
    },
  },
};

type FormStatus = "idle" | "loading" | "success" | "error";

export default function Contact() {
  const { language } = useLanguage();

  const t = content[language];
  const contactInfo = contactInfoData[language];

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    projectType: "",
    budget: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 정적 사이트라 자체 메일 서버가 없다. 문의는 실제로 응대하는 채널(채널톡)로 보낸다:
  // 작성 내용을 채팅 입력창에 채워 열고, 방문자가 전송을 누르면 접수된다. 이메일은 대안 경로.
  const buildInquiry = () => {
    const projectTypeLabel = formData.projectType
      ? t.form.projectTypes[formData.projectType as keyof typeof t.form.projectTypes]
      : "-";
    const budgetLabel = formData.budget
      ? t.form.budgets[formData.budget as keyof typeof t.form.budgets]
      : language === "ko"
      ? "미정"
      : "TBD";
    const lines =
      language === "ko"
        ? [
            "[프로젝트 문의]",
            `이름: ${formData.name}`,
            `이메일: ${formData.email}`,
            `회사명: ${formData.company || "-"}`,
            `프로젝트 유형: ${projectTypeLabel}`,
            `예상 예산: ${budgetLabel}`,
            "",
            formData.message,
          ]
        : [
            "[Project Inquiry]",
            `Name: ${formData.name}`,
            `Email: ${formData.email}`,
            `Company: ${formData.company || "-"}`,
            `Project type: ${projectTypeLabel}`,
            `Budget: ${budgetLabel}`,
            "",
            formData.message,
          ];
    return { text: lines.join("\n"), projectTypeLabel, budgetLabel };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { text, projectTypeLabel, budgetLabel } = buildInquiry();
    openChannelTalkWithMessage(text);
    trackEvent("generate_lead", {
      method: "channel_talk",
      project_type: projectTypeLabel,
      budget: budgetLabel,
    });
    setFormStatus("success");
  };

  const mailtoHref = () => {
    const { text, projectTypeLabel } = buildInquiry();
    const subject =
      language === "ko"
        ? `[프로젝트 문의] ${formData.name} — ${projectTypeLabel}`
        : `[Project Inquiry] ${formData.name} — ${projectTypeLabel}`;
    return `mailto:contact@redbridgedev.ai.kr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };

  const label = "mb-2 block font-mono text-xs tracking-[0.04em] text-text-muted";

  return (
    <section id="contact" className="relative overflow-hidden py-32">
      <div aria-hidden className="absolute inset-0 grid-pattern [mask-image:radial-gradient(ellipse_60%_50%_at_70%_60%,#000_20%,transparent_75%)]" />
      <MorphOrb size={640} intensity={0.5} className="-right-[180px] bottom-[-160px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="07"
          eyebrow={t.subtitle}
          title={t.title}
          highlight={t.titleHighlight}
          description={t.description}
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-5 lg:gap-12">
          {/* 연락처 · 빠른 연락 · 운영 시간 */}
          <Reveal className="space-y-8 lg:col-span-2">
            <ul className="border-b border-border">
              {contactInfo.map((info) => {
                const inner = (
                  <>
                    <info.icon weight="regular" className="h-5 w-5 shrink-0 text-volt" aria-hidden />
                    <span className="w-16 shrink-0 font-mono text-xs text-text-muted">{info.label}</span>
                    <span className="min-w-0 break-all font-medium text-paper transition-colors group-hover:text-volt">
                      {info.value}
                    </span>
                  </>
                );
                return (
                  <li key={info.label} className="border-t border-border">
                    {/* 주소처럼 연결할 곳이 없는 항목은 링크 대신 일반 줄로 렌더 */}
                    {info.href ? (
                      <a href={info.href} className="group flex min-h-16 items-center gap-4 py-4">
                        {inner}
                      </a>
                    ) : (
                      <div className="flex min-h-16 items-center gap-4 py-4">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => {
                trackEvent("chat_open", { location: "contact_quick" });
                openChannelTalk();
              }}
              className="btn-primary w-full py-4 text-base"
            >
              <ChatCircle weight="bold" className="h-5 w-5" aria-hidden />
              {t.chatButton}
            </button>

            <div className="rounded-3xl border border-border bg-surface p-6">
              <p className="eyebrow">{t.businessHours}</p>
              <dl className="mt-4 space-y-2 text-[15px] text-[#c9cdd8]">
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">{t.weekdays}</dt>
                  <dd className="font-mono">09:00 – 18:00</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">{t.lunchTime}</dt>
                  <dd className="font-mono">12:00 – 13:00</dd>
                </div>
              </dl>
              <p className="mt-4 text-sm text-text-muted">{t.urgentNotice}</p>
            </div>
          </Reveal>

          {/* 문의 양식 — 보내면 작성 내용이 채널톡 입력창에 채워진다 */}
          <Reveal delay={0.1} className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-3xl border border-border bg-surface p-6 sm:p-10"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={label}>
                    {t.form.name} *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    autoComplete="name"
                    className="glass-input"
                    placeholder={t.form.namePlaceholder}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className={label}>
                    {t.form.email} *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    autoComplete="email"
                    className="glass-input"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-company" className={label}>
                    {t.form.company}
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    autoComplete="organization"
                    className="glass-input"
                    placeholder={t.form.companyPlaceholder}
                  />
                </div>
                <div>
                  <label htmlFor="contact-type" className={label}>
                    {t.form.projectType} *
                  </label>
                  <select
                    id="contact-type"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleInputChange}
                    required
                    className="glass-input"
                  >
                    <option value="">{t.form.selectPlaceholder}</option>
                    {(Object.keys(t.form.projectTypes) as (keyof typeof t.form.projectTypes)[]).map((key) => (
                      <option key={key} value={key}>
                        {t.form.projectTypes[key]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 예산 — 고르면 볼트로 채워지는 알약 버튼 */}
              <fieldset>
                <legend className={label}>{t.form.budget}</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(t.form.budgets) as (keyof typeof t.form.budgets)[]).map((key) => {
                    const selected = formData.budget === key;
                    return (
                      <label
                        key={key}
                        className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-volt ${
                          selected
                            ? "border-volt bg-volt font-semibold text-ink"
                            : "border-border-strong text-[#c9cdd8] hover:border-volt hover:text-paper"
                        }`}
                      >
                        <input
                          type="radio"
                          name="budget"
                          value={key}
                          checked={selected}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        {t.form.budgets[key]}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="contact-message" className={label}>
                  {t.form.message} *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className="glass-input resize-none"
                  placeholder={t.form.messagePlaceholder}
                />
              </div>

              <button
                type="submit"
                disabled={formStatus === "loading" || formStatus === "success"}
                aria-live="polite"
                className={`group flex min-h-14 w-full items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,box-shadow] duration-300 ${
                  formStatus === "success"
                    ? "bg-surface-hover text-volt ring-1 ring-volt"
                    : formStatus === "error"
                    ? "bg-red-600 text-white"
                    : "bg-volt text-ink hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--volt)_70%,transparent)]"
                }`}
              >
                {formStatus === "loading" ? (
                  <>
                    <CircleNotch weight="bold" className="h-5 w-5 animate-spin" aria-hidden />
                    {t.submit.loading}
                  </>
                ) : formStatus === "success" ? (
                  <>
                    <CheckCircle weight="bold" className="h-5 w-5" aria-hidden />
                    {t.submit.success}
                  </>
                ) : formStatus === "error" ? (
                  <>
                    <WarningCircle weight="bold" className="h-5 w-5" aria-hidden />
                    {t.submit.error}
                  </>
                ) : (
                  <>
                    {t.submit.idle}
                    <PaperPlaneTilt weight="fill" className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1" aria-hidden />
                  </>
                )}
              </button>

              {formStatus === "success" && (
                <div role="status" className="text-sm leading-relaxed text-[#c9cdd8]">
                  <p>{t.submit.sentHint}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href={mailtoHref()}
                      onClick={() => trackEvent("generate_lead", { method: "email" })}
                      className="text-volt underline underline-offset-2 hover:text-volt-soft"
                    >
                      {t.submit.emailInstead}
                    </a>
                    <button
                      type="button"
                      onClick={() => setFormStatus("idle")}
                      className="text-mist underline underline-offset-2 hover:text-paper"
                    >
                      {t.submit.editAgain}
                    </button>
                  </p>
                </div>
              )}

              <p className="text-xs leading-relaxed text-text-muted">
                {t.submit.consent}{" "}
                <a
                  href="/개인정보처리방침.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-volt"
                >
                  {t.submit.consentLink}
                </a>
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
