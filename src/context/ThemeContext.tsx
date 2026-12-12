"use client";

import { createContext, useContext } from "react";

type Theme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

/* 2026-12 리브랜딩("Signal")부터 브랜드는 다크 전용이다 — 라이트 테마와 토글을 없앴다.
   서브페이지 컴포넌트가 아직 theme 값으로 분기하므로 같은 API를 유지하고 항상 "dark"를 준다.
   (예전에 localStorage에 저장된 "light" 값은 무시한다.) */
const value: ThemeContextType = { theme: "dark", toggleTheme: () => {} };

const ThemeContext = createContext<ThemeContextType>(value);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
