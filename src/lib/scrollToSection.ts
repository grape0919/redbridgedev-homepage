/** 같은 페이지 안의 섹션으로 이동한다 — 부드럽게 스크롤하고 키보드 초점도 그 섹션으로 옮긴다.
    초점이 누른 버튼에 남아 있으면 다음 Tab에서 브라우저가 첫 화면으로 되돌아갔다 (2026-12-12 검토).
    섹션은 tabindex="-1"로 초점만 받을 수 있게 한다(Tab 순서에는 들어가지 않는다). */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
