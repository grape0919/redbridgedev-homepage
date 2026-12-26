import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AxChrome, AxConsultButton, AxMailLink, type ConsultDraft } from "@/components/ax/chrome";
import {
  PAYMENTS_URL,
  PAYMENTS_INQUIRY_DRAFT,
  PAYMENTS_INQUIRY_SUBJECT,
  paymentsMeta,
  hero,
  benefits,
  scope,
  proof,
  process,
  faq,
  consult,
} from "@/components/payments/content";

/* 결제 도입(/payments/) — 토스페이먼츠 협력사 안내 페이지.
   /ax/와 같은 서브페이지 틀(헤더·카드·상담 버튼)을 쓴다. 문구 원칙은 content.ts 머리말 참고. */

export const metadata: Metadata = {
  title: paymentsMeta.title,
  description: paymentsMeta.description,
  alternates: { canonical: PAYMENTS_URL },
  openGraph: {
    title: `${paymentsMeta.title} | RED BRIDGE DEV`,
    description: paymentsMeta.description,
    url: PAYMENTS_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${paymentsMeta.title} | RED BRIDGE DEV`,
    description: paymentsMeta.description,
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: paymentsMeta.title,
    serviceType: "결제 연동 개발",
    description: paymentsMeta.description,
    url: PAYMENTS_URL,
    areaServed: "KR",
    provider: {
      "@type": "Organization",
      name: "RED BRIDGE DEV",
      url: "https://redbridgedev.ai.kr",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://redbridgedev.ai.kr/" },
      { "@type": "ListItem", position: 2, name: paymentsMeta.title, item: PAYMENTS_URL },
    ],
  },
];

const draft: ConsultDraft = {
  subject: PAYMENTS_INQUIRY_SUBJECT,
  body: PAYMENTS_INQUIRY_DRAFT,
  projectType: "payments",
};

const nav = {
  ko: [
    { href: "/payments/", label: "결제 도입" },
    { href: "/portfolio/", label: "포트폴리오" },
    { href: "/#contact", label: "문의" },
  ],
  en: [
    { href: "/payments/", label: "Payments" },
    { href: "/portfolio/", label: "Portfolio" },
    { href: "/#contact", label: "Contact" },
  ],
};

const card = "rounded-2xl border border-[var(--border)] bg-[var(--surface)]";
const muted = "text-[var(--text-secondary)]";

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-20 sm:mt-24 scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Dots({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((item) => (
        <li key={item} className={`flex gap-3 text-sm leading-relaxed ${muted}`}>
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PaymentsPage() {
  return (
    <AxChrome nav={nav}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 첫 화면 */}
      <header>
        {/* 토스페이먼츠 공식 로고(어두운 배경용, brand.toss.im 배포본). 색·비율·효과를 바꾸지 않고, 다른 요소와 붙이지 않는다 */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Image
            src="/partners/toss-payments-logo-white.png"
            alt="토스페이먼츠"
            width={720}
            height={86}
            priority
            className="h-6 w-auto sm:h-7"
          />
          <p className="inline-flex rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-sm font-medium">
            {hero.eyebrow}
          </p>
        </div>
        <h1 className="mt-5 text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
          {hero.title}
        </h1>
        <p className={`mt-6 max-w-3xl text-base sm:text-lg leading-relaxed ${muted}`}>
          {hero.description}
        </p>
        <p className={`mt-4 max-w-3xl text-sm sm:text-base leading-relaxed ${muted}`}>{hero.sub}</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <AxConsultButton label={hero.primary} location="payments_hero" draft={draft} />
          <a
            href="#process"
            className="inline-flex items-center justify-center self-start rounded-full border border-[var(--border)] px-7 py-3.5 font-medium transition-colors hover:border-red-600/60 hover:text-red-500"
          >
            {hero.secondary}
          </a>
        </div>
      </header>

      {/* 협력사 혜택 — 이 페이지의 핵심이라 흰 패널로 뒤집어 강조한다 */}
      <Section title={benefits.title}>
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          {benefits.items.map((b) => (
            <article key={b.title} className="rounded-2xl bg-volt p-7 text-ink">
              <p className="font-mono text-xs tracking-widest opacity-60">{b.label}</p>
              <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">{b.title}</h3>
              <p className="mt-3 text-sm leading-relaxed opacity-80">{b.text}</p>
            </article>
          ))}
        </div>
        <p className={`mt-4 ${card} px-5 py-4 text-sm leading-relaxed ${muted}`}>{benefits.note}</p>
      </Section>

      {/* 함께 진행하는 범위 */}
      <Section title={scope.title}>
        <div className="mt-8 grid lg:grid-cols-3 gap-4">
          {scope.items.map((s, i) => (
            <article key={s.title} className={`${card} p-6`}>
              <p className="font-mono text-xs tracking-widest text-red-500">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-xl font-bold">{s.title}</h3>
              <p className={`mt-3 text-sm leading-relaxed ${muted}`}>{s.description}</p>
              <Dots items={s.points} />
            </article>
          ))}
        </div>
        <Link
          href={proof.href}
          className={`mt-4 flex flex-col gap-3 ${card} p-6 transition-colors hover:border-red-600/60 sm:flex-row sm:items-center sm:justify-between`}
        >
          <span>
            <span className="rounded-full border border-red-600/50 px-3 py-1 text-xs font-medium text-red-500">
              {proof.badge}
            </span>
            <span className="mt-3 block font-bold">{proof.title}</span>
            <span className={`mt-1.5 block text-sm leading-relaxed ${muted}`}>{proof.text}</span>
          </span>
          <span className="shrink-0 text-sm font-medium">
            {proof.linkLabel} <span aria-hidden>→</span>
          </span>
        </Link>
      </Section>

      {/* 진행 절차 */}
      <Section id="process" title={process.title}>
        <ol className="mt-8 space-y-4">
          {process.steps.map((step, i) => (
            <li key={step.title} className={`${card} p-6 flex gap-5`}>
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600/10 text-sm font-bold text-red-500"
                aria-hidden
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold">{step.title}</h3>
                <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* FAQ */}
      <Section title={faq.title}>
        <dl className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {faq.items.map((f) => (
            <div key={f.q} className="py-6">
              <dt className="font-bold">
                <span className="text-red-500 mr-2">Q.</span>
                {f.q}
              </dt>
              <dd className={`mt-3 text-sm sm:text-[15px] leading-relaxed ${muted}`}>{f.a}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 문의 */}
      <Section id="consult" title={consult.title}>
        <div className={`mt-8 ${card} p-6 sm:p-10`}>
          <p className="max-w-3xl leading-relaxed">{consult.description}</p>
          <p className="mt-8 text-sm font-semibold">{consult.itemsTitle}</p>
          <Dots items={consult.items} />
          <div className="mt-8">
            <AxConsultButton label={consult.button} location="payments_consult" draft={draft} />
          </div>
          <p className={`mt-4 text-sm leading-relaxed ${muted}`}>{consult.hint}</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{consult.sensitive}</p>
          <p className="mt-4 text-sm">
            <AxMailLink draft={draft} location="payments_consult">
              {consult.mail}
            </AxMailLink>
          </p>
        </div>
      </Section>
    </AxChrome>
  );
}
