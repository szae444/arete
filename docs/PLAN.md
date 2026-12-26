# Arete — project plan

## Brief and name
An installable, responsive fitness journal inspired by Kabi's fast workout logging, nutrition tracking, and progress review. User selected **Arete**, from Ancient Greek aretē: excellence / virtue. Product interpretation: personal excellence built through practice. Dictionary reference: https://en.wiktionary.org/wiki/arete. This is not a domain or trademark clearance.

## Research and decisions
Kabi's public homepage and stylesheet were inspected directly; snapshots are in docs/research. These establish advertised features, not independently verified behavior inside its native apps.

| Kabi observation | Product value | Arete decision |
| --- | --- | --- |
| Reusable routines and previous weights/reps | Less work between sets | Built-in routines, editable sets, saved last-session values |
| Automatic rest timers and records | Useful feedback during training | Rest countdown; completed-session volume and best sets |
| Calories/macros and water | Daily context beyond workouts | Manual meal entry, macro totals, water increments, editable targets |
| Weekly volume, strength and history | Visible development | Actual saved workout history, weekly volume chart, body-weight log |
| Offline device storage | Gym connectivity independence | Offline app shell, persistent local records, JSON export/import |
| Dark surfaces, Unbounded display, orange/lime highlights | Athletic identity and high contrast | Original light blue-gray journal, restrained cobalt accent, system typography |
| 3D exercises, recovery estimates, social feed, AI food scan, health sync | Larger native ecosystem | Deferred; no invented integrations or medical recovery claims |

Source: https://trykabi.com/ . The public page advertises 300+ exercises, offline logging, health sync, meal tracking, social posts, account backup and deletion. Arete's initial scope does not imply parity with these services.

## Design system before implementation
Colors: canvas #F5F6F8, surface #FFFFFF, ink #192333, secondary #5F6B7A, action #315BCC, soft blue #EAF0FF. Green is reserved for completion; orange for nutrition context. Typeface: platform system sans for readable familiar controls, with a custom drawn Arete symbol and lowercase wordmark. Numbers use tabular figures.

Desktop: compact sidebar | spacious daily journal | contextual nutrition and hydration.
Mobile: single content column above persistent labeled bottom tabs; active workout opens a focused modal. All content left aligned except charts and compact numeric summaries.

Primary visual signature: a custom illustrated training still life, accompanied by a simple four-stage weekly training strip. Avoid generic marketing cards, fabricated achievements, excessive badges and decorative gradients. Cards group actual tasks; use separators for list items. No copied Kabi branding or assets.

Review against brief: initial dark/neon approach would too closely follow standard fitness templates. Revised to a light training journal with blue, original illustrations, and a compact workout sheet. Apple HIG principles govern readable hierarchy and behavior, not simulated iOS chrome.

## HIG application
Reviewed Apple HIG accessibility, typography, layout and tab-bar guidance (source JSON snapshots in research). Use semantic controls, 44px minimum interactive targets, visible focus, text alternatives, labeled persistent navigation, safe-area padding, rem sizing, reduced-motion support, and accessible native modal focus handling. Controls remain operable at narrow sizes and keyboard-only. Browser zoom remains enabled. Do not redistribute Apple's proprietary fonts or SF Symbols.
Sources: https://developer.apple.com/design/human-interface-guidelines/accessibility ; /layout ; /typography ; /tab-bars .

## Build sequence
1. Establish React/TypeScript/Vite, install selected dependencies and design skill with license/provenance.
2. Generate original assets: Arete mark, install icons, exercise/training artwork.
3. Build Today, Training, Nutrition, Progress and Settings flows.
4. Persist routines, session draft, completed workouts, meals, water, weight and goals; support backup and restore.
5. Add manifest, offline cache, installation guidance and update behavior.
6. Run type checks, production build and browser tests for real workflows, persistence, accessibility, responsive layouts and offline behavior.
7. Package source for D:\projects\arete, document setup and production requirements.

## Technical scope
React + TypeScript + Vite; Lucide icons; vite-plugin-pwa/Workbox; Zod validation; Playwright and axe-core testing; sharp for install-icon rasterization. Packages come from official npm releases (lockfile committed locally); upstream links and licenses recorded. No unnecessary full-repository clones.

Local-first v1: no account or server, no cloud sync, no analytics. Storage is origin/device-specific and can be cleared by the browser; export provides a portable backup. Production hosting requires HTTPS. Browser home-screen installation and OS integrations vary by browser. Real iOS/Android devices still need a release check.

## Acceptance criteria
A user can start a routine, edit/log sets, pause/skip a rest timer, finish and inspect a saved workout; record/remove meals; set targets; add/remove water; log weight; export/restore valid data; reload offline after initial visit. Empty states must be honest. Sample content is only available as an explicitly labeled demo. No dead CTAs.
