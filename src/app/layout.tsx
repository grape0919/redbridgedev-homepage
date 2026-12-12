import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import PerfWatchdog from "@/components/ui/PerfWatchdog";
import ScrollHoverGuard from "@/components/ui/ScrollHoverGuard";
import ChannelTalk from "@/components/ui/ChannelTalk";
import { LanguageProvider } from "@/context/LanguageContext";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

// 브랜드 서체: 라틴 디스플레이는 Space Grotesk, 라벨·숫자는 JetBrains Mono (한글은 Pretendard)
// 제목·라벨용 라틴 글꼴은 저장소에 둔 가변 woff2(라틴 서브셋, OFL)를 쓴다.
// next/font/google은 빌드 때 Google에서 CSS를 받아 오는데, 응답 형식이 바뀌면 Turbopack 빌드가 깨진다(2026-12).
// 한글은 두 글꼴에 없으므로 Pretendard로 넘어간다.
const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-latin.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-space-grotesk",
});
const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-latin.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#07080b",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://redbridgedev.ai.kr"),
  title: {
    default: "RED BRIDGE DEV | 홈페이지·웹서비스·MVP 개발 에이전시",
    template: "%s | RED BRIDGE DEV",
  },
  description:
    "RED BRIDGE DEV는 홈페이지·웹서비스·MVP·업무 시스템을 기획부터 배포·운영까지 한 팀이 책임지는 개발 에이전시입니다. 결제·인증·AI 연동까지, 지금 운영 중인 서비스로 증명합니다.",
  keywords: [
    "웹 개발",
    "앱 개발",
    "외주 개발",
    "솔루션 개발",
    "개발 에이전시",
    "React",
    "Next.js",
    "TypeScript",
    "Flutter",
    "FastAPI",
    "웹 에이전시",
    "앱 제작",
    "웹사이트 제작",
    "스타트업 개발",
    "MVP 개발",
    "web development",
    "app development",
    "outsourcing",
    "레드브릿지",
    "개발 외주",
    "홈페이지 제작",
    "AI 업무 자동화",
    "업무 자동화",
    "MCP 연동",
  ],
  authors: [{ name: "RED BRIDGE DEV", url: "https://redbridgedev.ai.kr" }],
  creator: "RED BRIDGE DEV",
  publisher: "레드브릿지데브 (RED BRIDGE DEV)",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "RED BRIDGE DEV | 홈페이지·웹서비스·MVP 개발 에이전시",
    description:
      "기획부터 배포·운영까지 한 팀이 책임지는 개발 에이전시. 운영 중인 서비스로 증명합니다.",
    url: "https://redbridgedev.ai.kr",
    siteName: "RED BRIDGE DEV",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "RED BRIDGE DEV - 홈페이지·웹서비스·MVP 개발 에이전시",
      },
    ],
    type: "website",
    locale: "ko_KR",
    alternateLocale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "RED BRIDGE DEV | 홈페이지·웹서비스·MVP 개발 에이전시",
    description:
      "기획부터 배포·운영까지 한 팀이 책임지는 개발 에이전시. 운영 중인 서비스로 증명합니다.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Google Search Console: DNS TXT record 방식으로 인증 완료 (meta 태그 불필요)
    other: {
      "naver-site-verification": "729940fb4ad85f837a18692f85177c4588519e37",
    },
  },
  alternates: {
    canonical: "https://redbridgedev.ai.kr",
  },
  category: "technology",
};

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "RED BRIDGE DEV",
  alternateName: "레드브릿지데브",
  legalName: "레드브릿지데브",
  url: "https://redbridgedev.ai.kr",
  logo: "https://redbridgedev.ai.kr/logo_red.png",
  description:
    "홈페이지·웹서비스·MVP·업무 시스템을 기획부터 운영까지 책임지는 개발 에이전시",
  foundingDate: "2024",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+82-10-2896-5049",
    contactType: "customer service",
    email: "contact@redbridgedev.ai.kr",
    availableLanguage: ["Korean", "English"],
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Ansan-si",
    addressRegion: "Gyeonggi-do",
    addressCountry: "KR",
  },
  sameAs: ["https://github.com/grape0919"],
  service: [
    {
      "@type": "Service",
      name: "홈페이지·브랜드 사이트 제작",
      description: "운영자가 직접 관리하는 CMS와 SEO를 갖춘 브랜드 사이트 제작",
    },
    {
      "@type": "Service",
      name: "웹서비스·SaaS·MVP 개발",
      description: "Next.js·FastAPI·Flutter 기반 웹서비스와 MVP를 기획부터 출시·운영까지",
    },
    {
      "@type": "Service",
      name: "업무 시스템·결제·인증 연동",
      description: "예약·대기열 같은 업무 시스템, 결제·본인인증, 검색 등 서버 기능 개발과 연동",
    },
    {
      "@type": "Service",
      name: "AI 업무 자동화·시스템 연동",
      description: "사내 DB·GA4와 AI 연결, 반복 업무 자동화, 기존 서비스 AI 기능 연동",
      url: "https://redbridgedev.ai.kr/ax/",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* JS가 꺼져 있으면 스크롤 등장(Reveal·FadeIn)이 시작값(투명)에 멈춘다 — 처음부터 보이게 한다 (2026-12-12 검토) */}
        <noscript
          dangerouslySetInnerHTML={{
            __html: "<style>[data-reveal]{opacity:1!important;transform:none!important}</style>",
          }}
        />
        <script
          id="ga4-init"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
var gaOptions = {send_page_view: false};
var testFlag = new URLSearchParams(location.search).get('rbd_test');
var isOperator = testFlag === '1';
try {
  if (testFlag === '1') sessionStorage.setItem('rbd_ga_operator', '1');
  if (testFlag === '0') sessionStorage.removeItem('rbd_ga_operator');
  isOperator = isOperator || sessionStorage.getItem('rbd_ga_operator') === '1';
} catch {}
try {
  isOperator = isOperator || localStorage.getItem('rbd_ga_operator') === '1';
} catch {}
if (isOperator) {
  gaOptions.traffic_type = 'rbd_operator';
  gaOptions.debug_mode = true;
  window.rbdOperatorTest = true;
}
gtag('config', '${GA_MEASUREMENT_ID}', gaOptions);
gtag('event', 'page_view', {page_location: window.location.href, page_referrer: document.referrer, send_to: '${GA_MEASUREMENT_ID}'});`,
          }}
        />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
        {/* 첫 페인트 전에 저장된 언어를 적용 (FOUC 방지). 브랜드가 다크 전용이라 테마는 고정이다 */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var l=localStorage.getItem('language');if(l==='en'||(!l&&navigator.language&&!navigator.language.toLowerCase().startsWith('ko'))){document.documentElement.lang='en';}}catch(e){}})();",
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="antialiased"
      >
        <PerfWatchdog />
        <ScrollHoverGuard />
        {/* 채널톡은 사이트 전체에서 한 번만 띄운다 (페이지별로 띄우면 화면 전환 시 종료된 채 다시 켜지지 않는다) */}
        <ChannelTalk />
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
        {/* AdSense - 지연 로드로 TBT 감소 */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1754856977895556"
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
