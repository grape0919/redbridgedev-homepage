# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Next.js dev server (Turbopack) on http://localhost:3000
npm run build     # Production build + static export to out/
npm run lint      # ESLint (flat config, next/core-web-vitals + next/typescript)
npx tsc --noEmit  # Type check only
```

No test runner is configured.

### Deploy

Firebase Hosting, static-exported site:

```bash
npm run build     # prebuild가 scripts/generate-sitemap.mjs로 public/sitemap.xml을 재생성 (lastmod = git 커밋 날짜)
firebase deploy --only hosting --project prod   # alias in .firebaserc → red-bridge-dev-homepage
npm run indexnow  # 배포 후 실행 — sitemap의 전체 URL을 IndexNow(Bing·Naver)에 제출
```

`firebase.json` serves `out/` (`trailingSlash: true`, no SPA rewrite — unknown URLs return real 404s).

## Architecture

Single-page marketing site for RED BRIDGE DEV (웹/앱/솔루션 외주 개발). Next.js 16 App Router, React 19, Tailwind v4, configured as **static export** (`next.config.ts` → `output: "export"`, `trailingSlash: true`, `images.unoptimized: true`).

### Page composition

[src/app/page.tsx](src/app/page.tsx) is a single `"use client"` component that stacks section components in order:
`Hero → AX(AI 업무 자동화) → Services → Portfolio → Process → About(왜 RED BRIDGE) → FAQ → Contact → Footer`, with `Navigation` as an overlay. Sections carry a numbered eyebrow (`01`–`07`, AX = 01) via `SectionHeader`'s `index` prop — renumber when reordering. `scripts/check-landing.mjs`(prebuild) enforces this order and the nav anchors — update `EXPECTED_ORDER` there when reordering. All sections live in [src/components/sections/](src/components/sections/) and are self-contained — each owns its copy (both `ko` and `en` objects inline) and its animation logic. There is no CMS or remote content source.

### i18n + theme

- [src/context/LanguageContext.tsx](src/context/LanguageContext.tsx): `ko`/`en` via `useLanguage()`. Persists to `localStorage.language`, initial value from `navigator.language`. Also exposes a `t(key)` helper with a flat dictionary, but **most sections bypass `t()` and inline their own `content = { ko, en }` object** — keep this pattern when editing copy.
- [src/context/ThemeContext.tsx](src/context/ThemeContext.tsx): **dark only** since the "Signal" rebrand (2026-12). `useTheme()` still exists so older subpage code compiles, but it always returns `dark` and `toggleTheme` is a no-op; the light theme, `ThemeToggle` and the theme part of the head script are gone. `LanguageContext` uses `useSyncExternalStore` (server snapshot `ko`) so the full page prerenders for SEO; a head inline script applies the stored lang before first paint.

Both providers wrap the app in [src/app/layout.tsx](src/app/layout.tsx). Landing sections no longer branch on `theme`; new code should use the Signal color tokens directly.

### Animation / 3D

- Framer Motion drives all section transitions. Shared helpers live in [src/components/ui/motion.tsx](src/components/ui/motion.tsx): `Reveal` (fade-in-up via `whileInView`, once, ease `EASE_SIGNAL` = cubic-bezier(.2,.8,.2,1)), `trackSpotlight` (sets `--mx/--my` for the `.spotlight` card glow, mouse only), `useSectionProgress` (scroll progress of a section, used by the Process line), and `MorphOrb` (two gradient blobs + a border-radius-morphing outline; transform/opacity only, optional parallax). GSAP was removed from the project (2026-12).
- Signature motions: masked line-by-line headline reveal (hero), scrolling outline marquee + pipeline signal flow (AX), spotlight cards with lift + volt border, nav active dot via `layoutId`, Process progress line filled by scroll, outlined numbers that fill on hover (About), FAQ `+` → `×`, footer outlined wordmark. CSS loops (`rb-*` keyframes) stop under `data-perf="low"` and `prefers-reduced-motion`.
- The Hero background is a wireframe bridge drawn on a **plain 2D canvas** — [BridgeCanvas](src/components/hero/BridgeCanvas.tsx) projects the 3D points itself (camera at (8,4,8) looking at the origin, 50° FOV, near-plane clipping for the floor grid). three.js/WebGL was removed (2026-11): the scene is only lines and points with no interaction, and three.js cost a 226KB-gzip chunk plus WebGL init jank. Do not bring three.js back unless the bridge needs real 3D features (lit surfaces, drag-to-rotate).
- It shows on **every device, phones included** (owner checked on a phone, 2026-11). Phones (<768px) draw at 20fps (30fps while the scroll morph is moving); in portrait the projection fits the bridge to the width and moves the scene center up to ~34% of the height so it sits behind the headline, not the CTA buttons. Pointer parallax is mouse-only. The bridge **rotates while it is drawn** (~3s, deck → towers → cables, swinging ~50° into place) and keeps rotating slowly afterwards — on every desktop; the owner asked for exactly this, do not gate it off. Obviously weak devices (≤2 cores / ≤2GB), `prefers-reduced-motion`, or adaptive perf mode only get `lowFps` (20fps instead of 30); it never disappears. `active={heroVisible}` stops the loop while the hero is off-screen (also when the tab is hidden).
- Bridge impact effects (2026-11, owner asked for more impact; ThreeRT was ruled out — its path tracer is native-only and falls back to plain three.js in browsers): a glowing pen head while drawing, a brief flash when the bridge completes, light pulses flowing along the cables/deck, pointer parallax (yaw ±0.14rad, pitch ±0.05rad), and depth-binned line brightness with a soft underglow. All of it is layered canvas strokes/gradients — **no `shadowBlur`, no CSS filters**.
- Hero scroll morph (2026-12, owner asked for parallax + morphing; Lottie was ruled out — weak glow support, no pointer response, needs After Effects assets): the hero is a `sticky` block inside a taller `#hero` section (spacer `70vh`, `85vh` from md). While that pinned range scrolls, [Hero](src/components/sections/Hero.tsx) writes the progress (0–1) into a ref and fades the copy up; BridgeCanvas reads the ref and morphs every bridge segment into a piece of a "work tools ↔ AI" network (hub + 6 labeled nodes, labels passed as `labels`), with layered parallax (grid sinks, floating points rise, slight zoom and yaw). A caption fades in at the end; scrolling back restores the bridge. If the copy is taller than the viewport (small phones) the sticky `top` is set negative so it pins once the copy's bottom reaches the viewport bottom. It runs on every device, **including low-power and perf-low mode** — the first version gated it on those and the owner's PC (perf-low) showed only the bridge; only `prefers-reduced-motion` removes the pinned range. The scroll handler only touches `transform`/`opacity` of a few elements once per frame (copy, hint, caption, bridge wrapper, and the `MorphOrb` behind the bridge, which fades to 30% during the morph so it does not cover the network nodes) — keep it that way. The orb also follows the mouse (pointer parallax on `orbRef`). The old GSAP scrub on the hero is gone.
- BridgeCanvas perf rules: points are built once; each frame transforms them into typed arrays and batches strokes by depth bin (about 0.4ms/frame measured). Keep per-frame work in that range. Hero text uses `text-shadow`, not `filter: drop-shadow`, because the canvas animates underneath.
- Adaptive perf mode: [PerfWatchdog](src/components/ui/PerfWatchdog.tsx) measures FPS **after `load` + a 2s warm-up**, and turns on `data-perf="low"` (`lowFps` bridge, `content-visibility` on sections) only after 3 consecutive sub-42fps seconds; the result sticks for the tab via sessionStorage. Do not measure from first paint — startup jank on ordinary PCs used to trip it (2026-11).
- Scroll hover guard: [ScrollHoverGuard](src/components/ui/ScrollHoverGuard.tsx) (root layout) sets `data-scrolling` on `<html>` while scrolling (cleared 150ms after the last scroll event), and CSS turns off `pointer-events` on `main > section`, non-fixed `main > div` and `footer`. Cards and links passing under a stationary mouse kept firing hover transitions; this was the remaining scroll cost after the glass cleanup (live: 38fps → 50fps, p95 50ms → 33ms, 2026-11). Keep fixed UI (nav, mobile menu) out of the selector.
- The custom cursor was removed (2026-11): hiding the OS cursor and drawing it on the main thread made pointer movement stutter on low-end PCs. Do not reintroduce it. (ESLint rule `react-hooks/set-state-in-effect` is enforced — prefer `useSyncExternalStore` for browser-state reads.)

### Positioning (2026-11)

The site speaks as an **agency** ("한 팀이 기획부터 운영까지"), never as a solo developer or a résumé. Since 2026-11 the hero leads with the **AX partner** message ("업무에 AI를 연결하고, 끝까지 함께 만드는 AX 파트너", owner request) — AI workflow automation first, websites/web services as part of the same scope. Keep it that way when editing copy:
- No "단독/1인/Solo", commit counts, or "재직 중 담당" framing in visible copy. Enterprise projects are "엔터프라이즈 기술 사례 — 핵심 엔지니어가 수행" with the confidentiality footnote.
- Services, FAQ, metadata and JSON-LD must only claim what the portfolio proves (Next.js/React, FastAPI, Flutter, Supabase/PostgreSQL/MySQL; payments, identity, search, AI). Each service card links to its proof case (`caseSlug`).
- Client names are anonymized unless the client's own product is ours (Vocaro). The wine importer case is anonymized at the client's request (slug `wine-importer`, no domain/brand); the clinic is "정형외과 의원".
- Portfolio order lives in `src/components/portfolio/meta.ts` (client/in-house first, enterprise after). Guides live in `src/components/guides/` (KO only).

### AX page (`/ax/`, 2026-11)

AI 업무 자동화·시스템 연동 service page. Copy lives in `src/components/ax/content.ts` (KO only), layout in `src/app/ax/page.tsx` (server-rendered, with Service/FAQPage/Breadcrumb JSON-LD), client shell + consult button in `src/components/ax/chrome.tsx`. Entry points: nav "AI 자동화", the landing `#ax` section ([AX.tsx](src/components/sections/AX.tsx) — replaced the old 6th Services card and the banner under the Services grid; its proof card shows "40분 → 3분대" with the "재직 중 수행 경험" badge), and the footer. The landing AX section follows the same copy rules below. Rules for its copy:
- Do not name the speaker as "한 팀" or "개발자 한 명" — keep the voice neutral.
- The cases are **experience gained while employed, not agency contracts**: every case carries the "재직 중 수행 경험" badge. No company names, product names, or launch countries.
- Only the confirmed scope and figures (e.g. 40분 → 3분대). No invented savings rates, guarantees, or features (access control, audit logs, auto-merge/deploy).
- The consult button opens ChannelTalk with the `[AI 업무 자동화 문의]` draft; never ask for passwords, API keys, or personal data in the first contact.

### Contact → ChannelTalk

There is no mail backend (static export). [Contact.tsx](src/components/sections/Contact.tsx) builds the inquiry text and opens ChannelTalk with it pre-filled (`openChannelTalkWithMessage` → `ChannelIO('openChat', undefined, text)`); the visitor presses send. A `mailto:` link is the fallback. `<ChannelTalk />` is mounted **once in the root layout** — do not mount it per page: a client-side route change unmounts the page copy, and the next page's buttons then call a messenger that never re-boots. The plugin only boots on the `redbridgedev.ai.kr` domain (Firebase preview channels won't open it), and it returns 401 to headless user agents — test with a regular Chrome UA. Do not reintroduce third-party form relays (FormSubmit was removed at the owner's request). `src/app/api/contact/route.ts` (nodemailer) is legacy and is **not** part of the static bundle.

### Analytics

GA4 is wired in [src/lib/analytics.ts](src/lib/analytics.ts): set `GA_MEASUREMENT_ID` and the layout loads gtag; `trackEvent()` is a no-op without it. Events: `generate_lead` (form → channel_talk/email), `chat_open`, `cta_click`, `select_content` (portfolio/service case clicks).

### SEO

[src/app/layout.tsx](src/app/layout.tsx) holds Metadata (OG, Twitter, robots), Naver site verification, and inline JSON-LD `Organization` + `Service` schema. Portfolio and guide pages set their own title/description/canonical and JSON-LD. `public/sitemap.xml` is generated at prebuild from the slugs in the two `meta.ts` files. `firebase.json` redirects retired URLs (`/portfolio/goldluckwine/` → `/portfolio/wine-importer/`, `/brief/` → `/guides/project-brief/`). English is a client-side toggle on the same URL (not indexable); guides are Korean only.

### Styling

Tailwind v4 (`@import "tailwindcss"` in [globals.css](src/app/globals.css), config via `@tailwindcss/postcss`). Body text is **Pretendard Variable** (npm `pretendard`, dynamic-subset CSS imported in layout — only the glyph ranges a page uses are fetched). Headlines use `font-display` (Space Grotesk via `next/font/google`, Korean glyphs fall back to Pretendard) and labels/eyebrows use `font-mono` (JetBrains Mono). `body` sets `word-break: keep-all` so Korean wraps by word.

Brand "Signal" (2026-12 AX rebrand, owner asked to drop the red branding): Ink `#07080B` background, Surface `#0E1016`, Line `#1C2030`, Paper `#F2F3F7` text, Mist `#A1A7B8` secondary, **Volt `#C8FF3C`** for signal/CTA (always with ink text on it), **Ion `#7C6CFF`** for depth/morph accents. Tokens are Tailwind colors (`bg-ink`, `text-paper`, `text-mist`, `bg-volt`, `text-ion`, `border-border`, …) defined in `@theme inline` in globals.css. The logo is [BrandMark](src/components/ui/BrandMark.tsx): two nodes joined by a cable curve with a signal dot traveling along it (`public/icon.svg` uses the same mark). Subpages (portfolio, guides, `/ax/`) still use `red-*` classes — globals.css remaps Tailwind's `red-*` scale to an Ion violet scale so they follow the new palette until they are redesigned; do not add new `red-*` usage. The PNG logos/OG image are still the old red ones.

Design rules: one section header (`SectionHeader`: numbered eyebrow, left-aligned display title with an optional volt `highlight`), one card surface (`.glass-panel`, flat surface + 1px border, 24px radius; subpage cards 16px — **no `backdrop-filter`, no large/multi-layer shadows, no masked or blend-mode pseudo-elements, no `blur-*` filters on decorations**; these made scrolling stutter on low-end PCs), pill buttons (`.btn-primary` volt / `.btn-secondary` outline), card titles 20px/700. Decorative children inside `.glass-panel` must carry the `absolute` class (the panel forces `position: relative` on other children). The hero message is the page `h1`; the nav uses light-on-dark colors while it sits over the hero regardless of theme. Subpages (portfolio, guides) share `PortfolioShell`, which renders the site `Footer`.

Top bar (2026-12, owner asked for a simpler bar that takes less space and has no glassmorphism): a flush 56px bar at `top-0` — transparent over the hero, a solid background plus one hairline border once scrolled. No floating rounded panel, no `backdrop-filter`, no shadow. The subpage header in `PortfolioShell` follows the same rule. Do not bring the glass nav back.

Business info in the footer and JSON-LD follows the 사업자등록증명 (2026-11-30): 상호 레드브릿지데브, 등록번호 494-36-01450, 사업장 경기도 안산시 상록구. The old trade name "마리파더" and the Seoul address are retired.
