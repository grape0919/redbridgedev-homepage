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
 * - generate_lead   문의 폼 제출 (method: channel_talk | email)
 * - chat_open       실시간 채팅 열기 (location)
 * - cta_click       주요 CTA 클릭 (location, label)
 * - select_content  포트폴리오·가이드 카드 클릭 (content_type, item_id)
 */
export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === "undefined" || !window.gtag) return;
  // Keep operator actions out of production click and lead counts.
  const eventName = window.rbdOperatorTest ? "operator_" + name : name;
  window.gtag("event", eventName, params);
}
