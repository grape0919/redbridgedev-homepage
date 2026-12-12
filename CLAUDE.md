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
- Hero "Signal Field" (2026-12-12): the owner found the wireframe bridge and its bridge → network scroll morph dated and too complex (removed — **do not bring it back**), then pointed at a "mysterious" AI-studio mood (dark space, out-of-focus particles, one iridescent object). [SignalField](src/components/hero/SignalField.tsx) draws two canvases: (1) ~150 soft particle sprites (70 on phones) in three depth layers on a **half-resolution** 2D canvas — the upscale is the blur, no filters; (2) the core, a **holographic twisted ribbon** lying on the upper-right → lower-left diagonal ([ribbon.ts](src/components/hero/ribbon.ts)): a ~5.6k-vertex triangle mesh drawn with raw WebGL, no 3D library (three.js not needed for one object). Color is chosen per pixel from the five `--holo-a…e` tones by viewing angle and reflection direction, over a dark chrome body with soft studio reflections, so the color flows as the ribbon turns. The ribbon barely deforms (only its twist breathes). The owner picked it on 2026-12-12 from mockups (A glass rod / **B twisted ribbon** / C crystal rod) after rejecting, the same day, a planet horizon, a dark liquid blob (looked copied from the reference site — **no blobs**), a 3D brand arch with big spheres at its feet (read as suggestive — **no rod-plus-two-spheres shapes**), and a minimal arch bridge; a flat rainbow gradient on a rim looked cheap and heavy shape wobble looked distorted. The twist, the small wave and the normals are recomputed on the CPU each frame and uploaded; the five colors come from a 64px palette texture. Edges use the browser's **MSAA** (`antialias: true`), and thin highlights are widened by `fwidth` of the reflection vector so they blur instead of breaking into dots. It was first a ray-marched fragment shader, which cost per pixel (lag) and stair-stepped on the ribbon's self-overlapping edges even with an FXAA pass (owner noticed both, 2026-12-12) — **do not go back to ray marching**. The core canvas renders at the display DPR clamped to 1.5–2 (1 under `data-perf="low"`) times a **dynamic resolution** factor: after a 1.5s warm-up, once frames run over 1.25× the target for 0.5s the factor drops by 0.82× (floor 0.6) and never goes back up. If WebGL is unavailable the core is hidden and only the particles show. Particles read `--ion`.
- Hero motion: background fades in, the core scales in (`.core-intro`, uses the `scale`/`opacity` properties because the script owns `transform`), h1 lines slide up out of masks. Particles drift and twinkle and move by depth with the mouse. The ribbon **follows the mouse** (owner request): it slides toward the cursor (±12% of the width, ±10% of the height), turns and tilts toward it (which shifts the colors), and fast mouse movement winds the twist further, then it unwinds with inertia (`kick`). On scroll near particles rise faster; the ribbon scrolls away with the page and fades — **no scroll parallax on the ribbon** (a 0.3× lag made it look like it trailed the scroll, owner found it odd), no pinning. The copy/stats fade is in Hero; everything else is inside SignalField. Desktop renders at the display refresh rate (a 30fps cap made the large mouse-following ribbon visibly step — owner reported it as lag, 2026-12-12); phones and `data-perf="low"` cap at 30fps. Mouse smoothing and the twist inertia are time-based (`dt`), so uneven frame intervals don't change the speed. The loop **stops while the hero is off-screen or the tab is hidden**, and `prefers-reduced-motion` draws one still frame. Top-right shows a mono "STATUS — ONLINE / KST clock" (text updated once a second, no re-render). Hero text uses `text-shadow`, not `filter: drop-shadow`.
- Adaptive perf mode: [PerfWatchdog](src/components/ui/PerfWatchdog.tsx) measures FPS **after `load` + a 2s warm-up**, and turns on `data-perf="low"` (stops decorative CSS loops such as the orbs, marquee and holo text, caps the hero canvas at 30fps with a lower ribbon resolution; `content-visibility` on sections) only after 3 consecutive sub-42fps seconds; the result sticks for the tab via sessionStorage. Do not measure from first paint — startup jank on ordinary PCs used to trip it (2026-11).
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

Tailwind v4 (`@import "tailwindcss"` in [globals.css](src/app/globals.css), config via `@tailwindcss/postcss`). Body text is **Pretendard Variable** (npm `pretendard`, dynamic-subset CSS imported in layout — only the glyph ranges a page uses are fetched). Headlines use `font-display` (Space Grotesk) and labels/eyebrows use `font-mono` (JetBrains Mono). Both are **self-hosted latin-subset variable woff2 files in `src/app/fonts/` loaded with `next/font/local`** — `next/font/google` broke the Turbopack build in 2026-12 when Google changed its CSS response, so do not switch back. Korean glyphs fall back to Pretendard. `body` sets `word-break: keep-all` so Korean wraps by word.

Brand "Signal" — **mono + holo** (2026-12-12; owner: no generic point color, something trendy, mono is fine if emphasis is solved without color): Ink `#07080B` background, Surface `#0E1016`, Line `#1C2030`, Paper `#F2F3F7` text, Mist `#A1A7B8` secondary. `--volt` is now **white** (`#F2F3F7`; the name stayed so classes like `bg-volt` keep working) for the primary button, inverted panels and small signal dots; `--ion` is a cool steel (`#8892AD`) for particles and faint glows. The only color is **holographic** (`--holo-a…e`, pastel thin-film tones), used as light/material, never as a flat brand color: the hero ribbon, the orbs, and `.text-holo` on **one or two key phrases per page** (currently the hero's "AX 파트너"). Earlier palettes (lime `#C8FF3C`/violet, then mono/ember/cobalt candidates) were compared on 2026-12-12. Emphasis without color, in this order: (1) weight + tone contrast — `SectionHeader` renders the title light-weight gray and the `highlight` semibold white; (2) inversion — a white panel with ink text for the single strongest proof (AX "40분 → 3분대") and the primary CTA; (3) scale — big display numbers; (4) holo material — sparingly; (5) mono metadata labels and numbering for context. Tokens are Tailwind colors (`bg-ink`, `text-paper`, `text-mist`, `bg-volt`, `text-ion`, `border-border`, …) defined in `@theme inline` in globals.css. **The palette lives only in `:root` (`--volt`, `--volt-soft`, `--ion`, `--holo-a…e`)** and everything (icons via `style={{ fill: "var(--volt)" }}`, orbs and glows via `color-mix()`, the hero canvases via computed style) reads it, so a palette change is a few-line edit. Never hard-code brand hex/rgba values in components. The logo is [BrandMark](src/components/ui/BrandMark.tsx): two nodes joined by a cable curve with a signal dot traveling along it (`public/icon.svg` uses the same mark). Subpages (portfolio, guides, `/ax/`) still use `red-*` classes — globals.css remaps Tailwind's `red-*` scale to a cool steel scale so they follow the mono palette until they are redesigned; do not add new `red-*` usage. The PNG logos/OG image are still the old red ones.

Design rules: one section header (`SectionHeader`: numbered eyebrow, left-aligned display title; the optional `highlight` is emphasized by weight/tone, not color), one card surface (`.glass-panel`, flat surface + 1px border, 24px radius; subpage cards 16px — **no `backdrop-filter`, no large/multi-layer shadows, no masked or blend-mode pseudo-elements, no `blur-*` filters on decorations**; these made scrolling stutter on low-end PCs), pill buttons (`.btn-primary` white / `.btn-secondary` outline), card titles 20px/700. Decorative children inside `.glass-panel` must carry the `absolute` class (the panel forces `position: relative` on other children). The hero message is the page `h1`; the nav uses light-on-dark colors while it sits over the hero regardless of theme. Subpages (portfolio, guides) share `PortfolioShell`, which renders the site `Footer`.

Top bar (2026-12, owner asked for a simpler bar that takes less space and has no glassmorphism): a flush 56px bar at `top-0` — transparent over the hero, a solid background plus one hairline border once scrolled. No floating rounded panel, no `backdrop-filter`, no shadow. The subpage header in `PortfolioShell` follows the same rule. Do not bring the glass nav back.

Business info in the footer and JSON-LD follows the 사업자등록증명 (2026-11-30): 상호 레드브릿지데브, 등록번호 494-36-01450, 사업장 경기도 안산시 상록구. The old trade name "마리파더" and the Seoul address are retired.
