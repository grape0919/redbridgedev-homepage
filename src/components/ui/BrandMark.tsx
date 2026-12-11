/* 브랜드 심볼 — 두 노드(지금의 업무 · AI)를 잇는 케이블 곡선.
   animated면 곡선을 따라 신호 점이 왕복한다 (CSS offset-path, 모션 최소화 설정이면 멈춤). */
export function BrandMark({
  size = 32,
  color = "var(--volt)",
  animated = false,
  className = "",
}: {
  size?: number;
  color?: string;
  animated?: boolean;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <path d="M5 22 Q16 2 27 22" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="5" cy="22" r="3.2" fill={color} />
      <circle cx="27" cy="22" r="3.2" fill={color} />
      {animated && <circle r="2" fill="var(--foreground)" className="signal-travel" />}
    </svg>
  );
}

/* 심볼 + 워드마크 + AX 태그 */
export default function BrandLockup({
  animated = true,
  showTag = true,
  label = "RED BRIDGE",
}: {
  animated?: boolean;
  showTag?: boolean;
  label?: string;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark animated={animated} />
      <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-paper">{label}</span>
      {showTag && (
        <span className="font-mono text-[11px] leading-none px-2 py-1 rounded-full border border-volt text-volt">
          AX
        </span>
      )}
    </span>
  );
}
