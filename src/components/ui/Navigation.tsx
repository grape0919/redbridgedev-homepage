"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import LanguageToggle from "./LanguageToggle";
import BrandLockup from "./BrandMark";
import { EASE_SIGNAL } from "./motion";
import { scrollToSection } from "@/lib/scrollToSection";

const navItems = {
  ko: [
    { name: "AI 자동화", href: "/ax/" },
    { name: "서비스", href: "#services" },
    { name: "포트폴리오", href: "#portfolio" },
    { name: "프로세스", href: "#process" },
    { name: "FAQ", href: "#faq" },
    { name: "가이드", href: "/guides/" },
  ],
  en: [
    { name: "AI Automation", href: "/ax/" },
    { name: "Services", href: "#services" },
    { name: "Portfolio", href: "#portfolio" },
    { name: "Process", href: "#process" },
    { name: "FAQ", href: "#faq" },
    { name: "Guides", href: "/guides/" },
  ],
};

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { language } = useLanguage();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const items = navItems[language];

  /* 휴대폰 메뉴가 열려 있는 동안: 첫 항목으로 초점을 옮기고, Tab은 메뉴(와 닫기 버튼) 안에서만 돈다.
     Esc로 닫으면 초점을 열기 버튼으로 돌려준다. 예전에는 초점이 뒤 화면으로 빠지고 Esc가 듣지 않았다 (2026-12-12 검토). */
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("a[href], button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = [
        toggleRef.current,
        ...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ].filter((el): el is HTMLElement => !!el);
      const i = focusables.indexOf(document.activeElement as HTMLElement);
      const last = focusables.length - 1;
      if (e.shiftKey ? i <= 0 : i === -1 || i === last) {
        e.preventDefault();
        focusables[e.shiftKey ? last : 0].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setIsScrolled(window.scrollY > 40);
      // 화면 위쪽 150px을 지난 마지막 섹션이 현재 섹션
      const ids = ["hero", "ax", "services", "portfolio", "process", "about", "faq", "contact"];
      let current = "hero";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 150) current = id;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const go = (href: string) => {
    // 섹션 앵커는 스크롤, 그 외(/ax/, /guides/)는 라우트 이동
    if (href.startsWith("#")) {
      scrollToSection(href.slice(1));
    } else {
      window.location.assign(href);
    }
    setIsMobileMenuOpen(false);
  };

  const ctaText = language === "ko" ? "프로젝트 문의" : "Start a Project";

  return (
    <>
      {/* 첫 등장(위에서 내려옴)은 CSS — JS가 오기 전에도 문의 버튼이 보여야 한다 */}
      <nav className="enter-down fixed top-0 inset-x-0 z-50">
        {/* 56px 평면 막대: 히어로 위에서는 투명, 스크롤하면 단색 잉크 배경 + 아래 실선 1개. backdrop-filter·그림자 없음 (CLAUDE.md 상단바 규칙) */}
        <div
          className={`border-b transition-colors duration-300 ${
            isScrolled || isMobileMenuOpen
              ? "bg-ink border-border"
              : "bg-transparent border-transparent"
          }`}
        >
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                go("#hero");
              }}
            >
              <BrandLockup />
              <span className="sr-only">{language === "ko" ? " — 맨 위로" : " — back to top"}</span>
            </a>

            <div className="hidden items-center gap-8 lg:flex">
              {items.map((item) => {
                const active = activeSection === item.href.slice(1);
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className={`link-sweep relative pb-0.5 text-[15px] transition-colors ${
                      active ? "text-paper" : "text-[#c9cdd8] hover:text-paper"
                    }`}
                  >
                    {item.name}
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute -top-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-volt"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="hidden items-center gap-3 lg:flex">
              <LanguageToggle />
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  go("#contact");
                }}
                className="btn-primary px-5 text-[15px]"
              >
                {ctaText}
              </a>
            </div>

            {/* 휴대폰 메뉴 버튼 — 두 줄이 X로 모핑된다 */}
            <button
              ref={toggleRef}
              type="button"
              aria-controls="mobile-menu"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border-strong lg:hidden"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              aria-label={
                isMobileMenuOpen
                  ? language === "ko" ? "메뉴 닫기" : "Close menu"
                  : language === "ko" ? "메뉴 열기" : "Open menu"
              }
              aria-expanded={isMobileMenuOpen}
            >
              <motion.span
                className="absolute h-[1.5px] w-5 rounded bg-paper"
                animate={isMobileMenuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }}
                transition={{ duration: 0.3, ease: EASE_SIGNAL }}
              />
              <motion.span
                className="absolute h-[1.5px] w-5 rounded bg-paper"
                animate={isMobileMenuOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }}
                transition={{ duration: 0.3, ease: EASE_SIGNAL }}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* 휴대폰 메뉴 — 화면 전체를 덮는 잉크색 패널, 항목이 차례로 올라온다 */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={panelRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={language === "ko" ? "메뉴" : "Menu"}
            initial={{ clipPath: "circle(0% at calc(100% - 40px) 34px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 40px) 34px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 40px) 34px)" }}
            transition={{ duration: 0.6, ease: EASE_SIGNAL }}
            className="fixed inset-0 z-40 bg-ink pt-14 lg:hidden"
          >
            <div className="flex h-full flex-col overflow-y-auto px-6 pb-10 pt-8">
              <ul className="flex flex-col">
                {[...items, { name: language === "ko" ? "문의" : "Contact", href: "#contact" }].map((item, index) => (
                  <motion.li
                    key={item.name}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + index * 0.06, duration: 0.5, ease: EASE_SIGNAL }}
                    className="border-b border-border"
                  >
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.href);
                      }}
                      className={`flex items-baseline gap-4 py-4 font-display text-[28px] font-bold tracking-[-0.03em] ${
                        activeSection === item.href.slice(1) ? "text-volt" : "text-paper"
                      }`}
                    >
                      <span className="font-mono text-xs font-normal text-text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item.name}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5, ease: EASE_SIGNAL }}
                className="mt-auto flex items-center justify-between gap-4 pt-10"
              >
                <LanguageToggle />
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    go("#contact");
                  }}
                  className="btn-primary flex-1 px-6 py-3"
                >
                  {ctaText}
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
