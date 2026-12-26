# Arete project instructions

Read `docs/PLAN.md` and `docs/RESEARCH.md` before changing the product scope or design. Use `.agents/skills/frontend-design/SKILL.md` for substantial UI work. This is a project-local instruction file, not a replacement for the user's global Codex settings.

Preserve the local-first design, original Arete identity, explicit demo labeling and data-export path. Do not add fabricated user metrics. Use semantic controls, visible keyboard focus, safe-area padding and responsive layouts. Keep UI targets at least 44 CSS pixels where possible.

Run `npm run build` for code changes. For affected flows, run the relevant Playwright tests against `npm run preview`. Use `npm run format`. Real-device PWA checks are separately documented and cannot be replaced by desktop viewport emulation.

Do not copy Kabi's branding or images. Preserve licenses and provenance for installed skills/dependencies. Do not add authentication, external APIs, analytics or native-health promises without a concrete product requirement.
