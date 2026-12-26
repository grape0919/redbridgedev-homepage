"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  GithubLogo,
  Envelope,
  ArrowUp,
} from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import BrandLockup from "@/components/ui/BrandMark";

const footerLinksData = {
  ko: {
    services: [
      { name: "홈페이지 · 브랜드 사이트", href: "#services" },
      { name: "웹서비스 · MVP", href: "#services" },
      { name: "업무 시스템", href: "#services" },
      { name: "결제 · 인증 · 백엔드", href: "#services" },
      { name: "AI 업무 자동화", href: "/ax/" },
      { name: "결제 도입 · 토스페이먼츠", href: "/payments/" },
    ],
    company: [
      { name: "왜 RED BRIDGE", href: "#about" },
      { name: "프로젝트 사례", href: "/portfolio/" },
      { name: "외주 개발 가이드", href: "/guides/" },
      { name: "문의하기", href: "#contact" },
    ],
  },
  en: {
    services: [
      { name: "Websites & Brand Sites", href: "#services" },
      { name: "Web Services & MVPs", href: "#services" },
      { name: "Business Systems", href: "#services" },
      { name: "Payments · Identity · Backend", href: "#services" },
      { name: "AI Workflow Automation", href: "/ax/" },
      { name: "Payments · Toss Payments", href: "/payments/" },
    ],
    company: [
      { name: "Why RED BRIDGE", href: "#about" },
      { name: "Case Studies", href: "/portfolio/" },
      { name: "Dev Guides", href: "/guides/" },
      { name: "Contact", href: "#contact" },
    ],
  },
};

const socialLinks = [
  { name: "Github", icon: GithubLogo, href: "https://github.com/grape0919" },
  { name: "Email", icon: Envelope, href: "mailto:contact@redbridgedev.ai.kr" },
];

const content = {
  ko: {
    tagline1: "업무와 AI를 잇는 AX 파트너.",
    tagline2: "홈페이지·웹서비스·MVP부터 AI 업무 자동화까지 만듭니다.",
    servicesTitle: "서비스",
    companyTitle: "회사",
    contactTitle: "연락처",
    emailLabel: "이메일",
    phoneLabel: "전화",
    addressLabel: "주소",
    address: "경기도 안산시 상록구",
    privacyPolicy: "개인정보처리방침",
  },
  en: {
    tagline1: "An AX partner connecting your work and AI.",
    tagline2: "Websites, web services, MVPs, and AI workflow automation.",
    servicesTitle: "Services",
    companyTitle: "Company",
    contactTitle: "Contact",
    emailLabel: "Email",
    phoneLabel: "Phone",
    addressLabel: "Address",
    address: "Sangnok-gu, Ansan-si, Gyeonggi-do, Korea",
    privacyPolicy: "Privacy Policy",
  },
};

export default function Footer() {
  const { language } = useLanguage();
  const t = content[language];
  const footerLinks = footerLinksData[language];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 서브페이지에서는 섹션이 없으므로 메인 페이지의 해당 섹션으로 이동한다
  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.assign(`/${href}`);
      }
    }
  };

  // 맨 위로 버튼: 충분히 내려왔을 때만, 데스크톱에서만 노출 (모바일에서는 콘텐츠를 가린다)
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = "link-sweep pb-0.5 text-[15px] text-[#c9cdd8] transition-colors hover:text-paper";

  return (
    <footer className="relative overflow-hidden border-t border-border bg-ink">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                if (document.getElementById("hero")) scrollToTop();
                else window.location.assign("/");
              }}
              className="inline-block"
            >
              <BrandLockup label="RED BRIDGE DEV" />
            </a>
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-mist">
              {t.tagline1}
              <br />
              {t.tagline2}
            </p>
            <div className="mt-6 flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={social.name}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border-strong text-mist transition-colors duration-300 hover:border-volt hover:bg-volt hover:text-ink"
                >
                  <social.icon size={18} weight="regular" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="eyebrow mb-6">{t.servicesTitle}</h3>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      if (link.href.startsWith("#")) {
                        e.preventDefault();
                        scrollToSection(link.href);
                      }
                    }}
                    className={linkClass}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow mb-6">{t.companyTitle}</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      if (link.href.startsWith("#")) {
                        e.preventDefault();
                        scrollToSection(link.href);
                      }
                    }}
                    className={linkClass}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow mb-6">{t.contactTitle}</h3>
            <ul className="space-y-4 text-[15px]">
              <li>
                <span className="mb-1 block font-mono text-xs text-text-muted">{t.emailLabel}</span>
                <a href="mailto:contact@redbridgedev.ai.kr" className={`${linkClass} break-all`}>
                  contact@redbridgedev.ai.kr
                </a>
              </li>
              <li>
                <span className="mb-1 block font-mono text-xs text-text-muted">{t.phoneLabel}</span>
                <a href="tel:010-2896-5049" className={linkClass}>
                  010-2896-5049
                </a>
              </li>
              <li>
                <span className="mb-1 block font-mono text-xs text-text-muted">{t.addressLabel}</span>
                <span className="text-[#c9cdd8]">{t.address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 큰 워드마크 — 윤곽선 글자, 호버하면 볼트로 차오른다 */}
        <div aria-hidden className="group mt-20 select-none overflow-hidden">
          <p className="text-outline text-outline-fill whitespace-nowrap font-display text-[clamp(56px,15.5vw,220px)] font-bold leading-[0.85] tracking-[-0.06em] text-[#2a2f3d] transition-colors duration-700 group-hover:text-volt">
            RED BRIDGE
          </p>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-6 border-t border-border pt-8 sm:flex-row">
          <div className="text-sm text-text-muted">
            <p>
              © {new Date().getFullYear()} RED BRIDGE DEV {language === "ko" && "(레드 브릿지 데브)"}. All rights reserved.
            </p>
            <div className="mt-2 space-y-0.5 text-xs">
              <p>{language === "ko" ? "상호: 레드브릿지데브 | 대표자명: 김홍교" : "Business Name: RED BRIDGE DEV | CEO: Hongkyo Kim"}</p>
              <p>{language === "ko" ? "사업자등록번호: 494-36-01450" : "Business Registration: 494-36-01450"}</p>
              <p>
                {language === "ko"
                  ? "사업장 주소: 경기도 안산시 상록구 초당5길 16, 202호"
                  : "Address: 202, 16 Chodang 5-gil, Sangnok-gu, Ansan-si, Gyeonggi-do, Korea"}
              </p>
            </div>
          </div>
          <a href="/개인정보처리방침.pdf" download className="link-sweep pb-0.5 text-sm text-mist hover:text-paper">
            {t.privacyPolicy}
          </a>
        </div>
      </div>

      {/* 맨 위로 — 데스크톱 전용 */}
      <motion.button
        type="button"
        onClick={scrollToTop}
        aria-label={language === "ko" ? "맨 위로" : "Back to top"}
        aria-hidden={!showTop}
        tabIndex={showTop ? 0 : -1}
        className={`fixed bottom-24 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-surface text-paper transition-colors duration-300 hover:border-volt hover:bg-volt hover:text-ink md:flex ${
          showTop ? "" : "pointer-events-none"
        }`}
        initial={false}
        animate={{ opacity: showTop ? 1 : 0, y: showTop ? 0 : 12 }}
        transition={{ duration: 0.3 }}
      >
        <ArrowUp size={20} weight="bold" />
      </motion.button>
    </footer>
  );
}
