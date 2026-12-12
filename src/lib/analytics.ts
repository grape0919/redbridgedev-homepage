export const GA_MEASUREMENT_ID = "G-07JYCM89ZY";

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    rbdOperatorTest?: boolean;
    dataLayer?: unknown[];
  }
}

/**
 * 전환·행동 이벤트 기록. 사용 중인 이벤트:
 * - generate_lead   채널톡에서 상담이 실제로 만들어짐 — 방문자가 채팅에서 전송했을 때 한 번 (onChatCreated).
 *                   method: channel_talk, location(연 경로), project_type·budget(문의 폼에서 열었을 때).
 *                   2026-12-12 전에는 폼 버튼을 누르는 순간 기록해 채팅이 안 열려도 전환으로 잡혔다.
 * - chat_open       채팅이 준비돼 실제로 열림 (location, …)
 * - chat_open_failed 채팅을 열지 못함 — 스크립트 차단·boot 실패·시간 초과 (location)
 * - contact_fallback 채팅 실패 뒤 대체 경로 (method: copy | email | retry, location)
 * - email_click     메일 링크 클릭 (location) — 발송 여부는 알 수 없어 리드로 세지 않는다
 * - cta_click       주요 CTA 클릭 (location, label)
 * - select_content  포트폴리오·가이드 카드 클릭 (content_type, item_id)
 */
export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === "undefined" || !window.gtag) return;
  // Keep operator actions out of production click and lead counts.
  const eventName = window.rbdOperatorTest ? "operator_" + name : name;
  window.gtag("event", eventName, params);
}
