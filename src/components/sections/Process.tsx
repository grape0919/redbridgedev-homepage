"use client";

import { motion, useSpring, useTransform, type MotionValue } from "framer-motion";
import {
  RbdProcessConsultation,
  RbdProcessPlanning,
  RbdProcessDesign,
  RbdProcessDevelopment,
  RbdProcessTesting,
  RbdProcessLaunch,
  RbdProcessMaintenance,
} from "@/components/icons/rbd-icons";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { Reveal, useSectionProgress } from "@/components/ui/motion";



const processData = {
  ko: [
    {
      icon: RbdProcessConsultation,
      step: "01",
      title: "상담 & 분석",
      description: "프로젝트 목표, 요구사항, 예산을 파악하고 최적의 솔루션을 제안합니다.",
      duration: "1-2일",
    },
    {
      icon: RbdProcessPlanning,
      step: "02",
      title: "기획 & 설계",
      description: "상세 기능 명세서, 와이어프레임, 시스템 아키텍처를 설계합니다.",
      duration: "1-2주",
    },
    {
      icon: RbdProcessDesign,
      step: "03",
      title: "디자인",
      description: "브랜드 아이덴티티를 반영한 UI/UX 디자인을 제작합니다.",
      duration: "1-2주",
    },
    {
      icon: RbdProcessDevelopment,
      step: "04",
      title: "개발",
      description: "최신 기술 스택으로 안정적이고 확장 가능한 코드를 작성합니다.",
      duration: "2-8주",
    },
    {
      icon: RbdProcessTesting,
      step: "05",
      title: "테스트 & QA",
      description: "철저한 테스트를 통해 버그를 수정하고 품질을 보장합니다.",
      duration: "1-2주",
    },
    {
      icon: RbdProcessLaunch,
      step: "06",
      title: "배포 & 런칭",
      description: "최적화된 환경에서 서비스를 배포하고 모니터링을 시작합니다.",
      duration: "1-3일",
    },
    {
      icon: RbdProcessMaintenance,
      step: "07",
      title: "유지보수",
      description: "지속적인 모니터링과 업데이트로 서비스 안정성을 유지합니다.",
      duration: "지속",
    },
  ],
  en: [
    {
      icon: RbdProcessConsultation,
      step: "01",
      title: "Consultation & Analysis",
      description: "Understand project goals, requirements, and budget to propose optimal solutions.",
      duration: "1-2 days",
    },
    {
      icon: RbdProcessPlanning,
      step: "02",
      title: "Planning & Design",
      description: "Design detailed specifications, wireframes, and system architecture.",
      duration: "1-2 weeks",
    },
    {
      icon: RbdProcessDesign,
      step: "03",
      title: "Design",
      description: "Create UI/UX design reflecting brand identity.",
      duration: "1-2 weeks",
    },
    {
      icon: RbdProcessDevelopment,
      step: "04",
      title: "Development",
      description: "Write stable and scalable code with the latest technology stack.",
      duration: "2-8 weeks",
    },
    {
      icon: RbdProcessTesting,
      step: "05",
      title: "Testing & QA",
      description: "Fix bugs and ensure quality through thorough testing.",
      duration: "1-2 weeks",
    },
    {
      icon: RbdProcessLaunch,
      step: "06",
      title: "Deployment & Launch",
      description: "Deploy service in an optimized environment and start monitoring.",
      duration: "1-3 days",
    },
    {
      icon: RbdProcessMaintenance,
      step: "07",
      title: "Maintenance",
      description: "Maintain service stability with continuous monitoring and updates.",
      duration: "Ongoing",
    },
  ],
};

type Step = (typeof processData)["ko"][number];

const content = {
  ko: {
    subtitle: "Process",
    title: "상담부터 운영까지,",
    titleHighlight: "한 흐름으로",
    description: "단계마다 진행 상황을 공유하고 피드백을 반영합니다. 배포 뒤에도 운영과 유지보수를 이어서 맡습니다.",
  },
  en: {
    subtitle: "Process",
    title: "From consultation to operations,",
    titleHighlight: "in one flow",
    description: "We share progress at every stage and fold in your feedback — and keep running and maintaining it after launch.",
  },
};

/* 진행선이 이 단계에 닿으면 점이 볼트로 차오른다 (스크롤 진행도 → 안쪽 원 투명도, 리렌더 없음) */
function StepItem({ step, index, total, progress }: { step: Step; index: number; total: number; progress: MotionValue<number> }) {
  const at = index / (total - 1);
  const fill = useTransform(progress, [Math.max(0, at - 0.04), at + 0.02], [0, 1]);
  const Icon = step.icon;
  return (
    <Reveal as="li" delay={index * 0.06} className="relative pl-12 lg:pl-0">
      <span
        aria-hidden
        className="absolute left-[9px] top-1 block h-3.5 w-3.5 rounded-full border-2 border-volt bg-ink lg:relative lg:left-0 lg:top-0"
      >
        <motion.span style={{ opacity: fill }} className="absolute inset-0 rounded-full bg-volt" />
      </span>
      <div className="lg:mt-8">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-text-muted">{step.step}</span>
          <Icon className="h-6 w-6 text-mist" aria-hidden />
        </div>
        <h3 className="mt-3 font-display text-[19px] font-bold tracking-[-0.02em] text-paper">{step.title}</h3>
        <p className="mt-2 text-sm leading-[1.7] text-mist">{step.description}</p>
        <span className="mt-3 inline-block rounded-full border border-border-strong px-2.5 py-1 font-mono text-[11px] text-[#c9cdd8]">
          {step.duration}
        </span>
      </div>
    </Reveal>
  );
}

export default function Process() {
  const { language } = useLanguage();
  const steps = processData[language];
  const t = content[language];
  // 목록이 화면 아래 80% 지점에 닿을 때 시작해 끝이 60% 지점을 지날 때 다 찬다
  const { ref, progress } = useSectionProgress<HTMLOListElement>(["start 0.8", "end 0.6"]);
  const scale = useSpring(progress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section id="process" className="relative py-32">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="04"
          eyebrow={t.subtitle}
          title={t.title}
          highlight={t.titleHighlight}
          description={t.description}
          split
        />

        <div className="relative mt-20">
          {/* 진행선 — 넓은 화면은 가로, 휴대폰은 세로 */}
          <div aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-0.5 bg-border lg:block" />
          <motion.div
            aria-hidden
            style={{ scaleX: scale }}
            className="absolute left-0 right-0 top-[7px] hidden h-0.5 origin-left bg-gradient-to-r from-volt to-ion lg:block"
          />
          <div aria-hidden className="absolute bottom-0 left-[15px] top-1 w-0.5 bg-border lg:hidden" />
          <motion.div
            aria-hidden
            style={{ scaleY: scale }}
            className="absolute bottom-0 left-[15px] top-1 w-0.5 origin-top bg-gradient-to-b from-volt to-ion lg:hidden"
          />

          <ol ref={ref} className="relative grid gap-12 lg:grid-cols-7 lg:gap-6">
            {steps.map((step, index) => (
              <StepItem key={step.step} step={step} index={index} total={steps.length} progress={progress} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
