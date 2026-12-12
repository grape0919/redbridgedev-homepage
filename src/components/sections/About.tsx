"use client";

import {
  RbdValueStability,
  RbdValueScalability,
  RbdValueCollaboration,
} from "@/components/icons/rbd-icons";
import { useLanguage } from "@/context/LanguageContext";
import SectionHeader from "@/components/ui/SectionHeader";
import { Reveal, trackSpotlight } from "@/components/ui/motion";



const valuesData = {
  ko: [
    {
      icon: RbdValueStability,
      title: "끝까지 책임지는 오너십",
      description:
        "설계부터 배포·운영 알림·런북까지 한 팀이 한 사이클을 완결합니다. 납품하고 사라지지 않습니다.",
    },
    {
      icon: RbdValueScalability,
      title: "운영 중인 서비스로 증명",
      description:
        "결제·인증·검색·AI를 실서비스에서 직접 운영해 봤습니다. 포트폴리오는 데모가 아니라 지금 돌아가는 서비스입니다.",
    },
    {
      icon: RbdValueCollaboration,
      title: "실패하는 경로부터 설계",
      description:
        "망취소, 드리프트 감시, 롤백 런북처럼 '잘못됐을 때'를 먼저 설계합니다. 서비스를 세우지 않고 갈아끼우는 데 익숙합니다.",
    },
  ],
  en: [
    {
      icon: RbdValueStability,
      title: "Ownership to the End",
      description:
        "One team closes the full loop — design, deployment, ops alerts, runbooks. We don't deliver and disappear.",
    },
    {
      icon: RbdValueScalability,
      title: "Proven in Production",
      description:
        "Payments, identity, search, and AI — we've run them in live services. Our portfolio isn't demos; it's services running today.",
    },
    {
      icon: RbdValueCollaboration,
      title: "Failure Paths Designed First",
      description:
        "Net-cancel workers, drift monitoring, rollback runbooks — we design for when things go wrong, and swap parts without stopping the service.",
    },
  ],
};

// 포트폴리오에서 실제로 사용한 스택만 — 과장 없이
const techStack = [
  { name: "Next.js", category: "Frontend" },
  { name: "React", category: "Frontend" },
  { name: "TypeScript", category: "Language" },
  { name: "Python", category: "Backend" },
  { name: "FastAPI", category: "Backend" },
  { name: "Flutter", category: "Mobile" },
  { name: "PostgreSQL", category: "Database" },
  { name: "MySQL", category: "Database" },
  { name: "Supabase", category: "Backend" },
  { name: "OpenSearch", category: "Search" },
  { name: "Docker", category: "DevOps" },
  { name: "GitHub Actions", category: "DevOps" },
];

const content = {
  ko: {
    subtitle: "Why RED BRIDGE",
    title: "왜",
    titleHighlight: "RED BRIDGE인가",
    description:
      "외주는 결국 '누가 끝까지 책임지느냐'의 문제입니다. 설계부터 배포·운영까지 한 팀이 책임지고, 지금 운영 중인 실제 서비스로 증명합니다.",
    techSubtitle: "Tech Stack",
    techTitle: "기술 스택",
  },
  en: {
    subtitle: "Why RED BRIDGE",
    title: "Why",
    titleHighlight: "RED BRIDGE",
    description:
      "Outsourcing comes down to who owns the outcome. One team owns design through deployment and operations — proven by services running in production today.",
    techSubtitle: "Tech Stack",
    techTitle: "Technology Stack",
  },
};

export default function About() {
  const { language } = useLanguage();
  const t = content[language];
  const values = valuesData[language];

  return (
    <section id="about" className="relative py-32">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="05"
          eyebrow={t.subtitle}
          title={t.title}
          highlight={t.titleHighlight}
          description={t.description}
          split
        />

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {values.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.08} className="h-full">
              <div
                onPointerMove={trackSpotlight}
                className="spotlight group relative h-full overflow-hidden rounded-b-3xl border-t-2 border-volt bg-surface p-8 sm:p-10"
              >
                <div className="relative z-[2] flex items-start justify-between">
                  <span className="text-outline text-outline-fill font-display text-7xl font-bold leading-none tracking-[-0.05em] text-volt">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <value.icon className="h-9 w-9 text-mist" aria-hidden />
                </div>
                <h3 className="relative z-[2] mt-8 font-display text-[22px] font-bold tracking-[-0.02em] text-paper">
                  {value.title}
                </h3>
                <p className="relative z-[2] mt-3 text-[15px] leading-[1.75] text-mist">{value.description}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* 기술 스택 — 포트폴리오에서 실제로 쓴 것만 */}
        <Reveal className="mt-16">
          <div className="flex flex-col gap-6 border-t border-border pt-10 lg:flex-row lg:items-center lg:gap-12">
            <span className="eyebrow shrink-0">{t.techSubtitle}</span>
            <ul className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <li
                  key={tech.name}
                  className="group flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-sm text-[#c9cdd8] transition-colors duration-300 hover:border-volt hover:text-paper"
                >
                  {tech.name}
                  <span className="font-mono text-[11px] text-text-muted transition-colors group-hover:text-volt">
                    {tech.category}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
