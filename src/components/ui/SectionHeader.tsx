"use client";

import { Reveal } from "@/components/ui/motion";

interface SectionHeaderProps {
  /** 섹션 번호 (예: "02") — 볼트색으로 표시 */
  index?: string;
  /** 작은 모노 라벨 (예: SERVICES) */
  eyebrow: string;
  title: string;
  /** 제목 중 볼트색으로 강조할 뒷부분 */
  highlight?: string;
  description?: string;
  /** 설명을 제목 오른쪽에 둔다 (넓은 화면) */
  split?: boolean;
  className?: string;
}

/* 모든 랜딩 섹션이 공유하는 헤더 — 번호 · 라벨 / 큰 제목(+강조어) / 설명. 왼쪽 정렬 */
export default function SectionHeader({
  index,
  eyebrow,
  title,
  highlight,
  description,
  split = false,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={className}>
      <Reveal className="eyebrow flex items-center gap-3">
        {index && <span className="text-volt">{index}</span>}
        <span aria-hidden className="h-px w-10 bg-border-strong" />
        <span>{eyebrow}</span>
      </Reveal>
      <div
        className={
          split
            ? "mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16"
            : "mt-5"
        }
      >
        <Reveal delay={0.08} className={split ? "lg:flex-[1.3]" : ""}>
          {/* 강조는 색이 아니라 굵기·명도 대비로 한다 (모노 팔레트, 2026-12-12):
              강조어가 있으면 나머지 제목은 가늘고 회색, 강조어만 굵고 흰색. 강조어가 없으면 제목 전체를 흰색 중간 굵기로. */}
          <h2
            className={`font-display text-[clamp(34px,4.6vw,60px)] leading-[1.14] tracking-[-0.035em] ${
              highlight ? "font-light text-mist" : "font-medium text-paper"
            }`}
          >
            {title}
            {highlight && (
              <>
                {" "}
                <span className="font-semibold text-paper">{highlight}</span>
              </>
            )}
          </h2>
        </Reveal>
        {description && (
          <Reveal delay={0.16} className={split ? "lg:flex-1" : ""}>
            <p
              className={`text-[17px] leading-[1.75] text-mist ${
                split ? "" : "mt-5 max-w-2xl"
              }`}
            >
              {description}
            </p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
