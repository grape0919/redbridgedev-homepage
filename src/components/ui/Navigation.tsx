"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { List, X } from "@phosphor-icons/react";
import Image from "next/image";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";

const navItems = {
  ko: [
    { name: "서비스", href: "#services" },
    { name: "AI 자동화", href: "/ax/" },
    { name: "포트폴리오", href: "#portfolio" },
    { name: "프로세스", href: "#process" },
    { name: "FAQ", href: "#faq" },
    { name: "가이드", href: "/guides/" },
    { name: "문의", href: "#contact" },
  ],
  en: [
    { name: "Services", href: "#services" },
    { name: "AI Automation", href: "/ax/" },
    { name: "Portfolio", href: "#portfolio" },
    { name: "Process", href: "#process" },
    { name: "FAQ", href: "#faq" },
    { name: "Guides", href: "/guides/" },
    { name: "Contact", href: "#contact" },
  ],
};

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { theme } = useTheme();
  const { language } = useLanguage();

  const items = navItems[language];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Update active section based on scroll position
      const sections = items.map((item) => item.href.slice(1));
      for (const section of sections.reverse()) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollToSection = (href: string) => {
    // 섹션 앵커는 스크롤, 그 외(/guides/ 등)는 라우트 이동
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.assign(href);
    }
    setIsMobileMenuOpen(false);
  };

  const ctaText = language === "ko" ? "프로젝트 문의" : "Get Started";
  // 스크롤 전에는 내비가 투명한 채로 어두운 히어로 위에 놓인다 — 테마와 무관하게 밝은 색을 쓴다
  const onDark = theme === "dark" || !isScrolled;

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 inset-x-0 z-50"
      >
        {/* 얇은 막대(56px) — 스크롤 전에는 투명, 스크롤하면 단색 배경과 아래 실선 한 줄. 블러·그림자·둥근 패널 없음 */}
        <div
          className={`border-b transition-colors duration-300 ${
            !isScrolled && !isMobileMenuOpen
              ? "bg-transparent border-transparent"
              : theme === "dark"
              ? "bg-black/95 border-white/10"
              : "bg-white/95 border-gray-200"
          }`}
        >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <motion.a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#hero");
              }}
              className="flex items-center gap-3 group"
              whileHover={{ scale: 1.02 }}
            >
              <Image
                src={onDark ? "/logo_white.png" : "/logo_red.png"}
                alt="RED BRIDGE DEV"
                width={160}
                height={40}
                className="h-7 w-auto"
                priority
              />
            </motion.a>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              {items.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className={`relative text-sm font-medium transition-colors ${
                    activeSection === item.href.slice(1)
                      ? "text-red-500"
                      : onDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  whileHover={{ y: -2 }}
                >
                  {item.name}
                  {activeSection === item.href.slice(1) && (
                    <motion.div
                      layoutId="activeSection"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.a>
              ))}

              <div className="flex items-center gap-3 ml-2">
                <LanguageToggle />
                <ThemeToggle />
              </div>

              <motion.a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#contact");
                }}
                className="btn-primary px-5 py-2 text-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {ctaText}
              </motion.a>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center">
              <motion.button
                className={`p-2 ${onDark ? "text-white" : "text-gray-900"}`}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? (language === "ko" ? "메뉴 닫기" : "Close menu") : (language === "ko" ? "메뉴 열기" : "Open menu")}
                aria-expanded={isMobileMenuOpen}
                whileTap={{ scale: 0.9 }}
              >
                {isMobileMenuOpen ? <X size={24} weight="bold" /> : <List size={24} weight="bold" />}
              </motion.button>
            </div>
          </div>
        </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className={`absolute inset-0 ${
                theme === "dark" ? "bg-black/80" : "bg-white/85"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-14 bottom-0 w-72 max-w-[85vw]"
            >
              {/* 불투명 단색 패널 — 블러가 없으므로 뒤 본문이 비치면 글자가 겹쳐 읽기 어렵다 */}
              <div
                className={`h-full p-8 overflow-y-auto border-l ${
                  theme === "dark" ? "bg-[#0b0b0d] border-white/10" : "bg-white border-gray-200"
                }`}
              >
              <div className="flex flex-col gap-6">
                {items.map((item, index) => (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`text-2xl font-light ${
                      activeSection === item.href.slice(1)
                        ? "text-red-500"
                        : theme === "dark"
                        ? "text-gray-300"
                        : "text-gray-700"
                    }`}
                  >
                    {item.name}
                  </motion.a>
                ))}
                <motion.a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("#contact");
                  }}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                  className="btn-primary mt-4 px-6 py-3 w-full"
                >
                  {ctaText}
                </motion.a>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className={`mt-6 pt-6 flex items-center gap-3 border-t ${
                    theme === "dark" ? "border-gray-800" : "border-gray-200"
                  }`}
                >
                  <LanguageToggle />
                  <ThemeToggle />
                </motion.div>
              </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
