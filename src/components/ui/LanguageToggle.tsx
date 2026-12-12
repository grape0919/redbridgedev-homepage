"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

/* KO / EN 스위치 — 선택된 쪽 아래로 볼트 알약이 미끄러진다 */
export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => setLanguage(language === "ko" ? "en" : "ko")}
      className="relative flex h-9 items-center rounded-full border border-border-strong p-0.5 font-mono text-xs"
    >
      {(["ko", "en"] as const).map((lang) => (
        <span
          key={lang}
          className={`relative z-10 flex h-full w-10 items-center justify-center rounded-full transition-colors duration-300 ${
            language === lang ? "text-ink" : "text-mist"
          }`}
        >
          {language === lang && (
            <motion.span
              layoutId="lang-pill"
              className="absolute inset-0 -z-10 rounded-full bg-volt"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          {lang.toUpperCase()}
        </span>
      ))}
      {/* 접근성 이름 = 보이는 글자(KO EN) + 설명 — 보이는 이름과 읽히는 이름이 달랐다 (2026-12-12 검토) */}
      <span className="sr-only">{language === "ko" ? " — Switch to English" : " — 한국어로 보기"}</span>
    </button>
  );
}
