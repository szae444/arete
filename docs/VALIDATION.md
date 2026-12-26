# Validation record

## Completed in this workspace

- TypeScript strict type checking and Vite production build: passed.
- Prettier source formatting check: passed.
- Nine-test Chromium suite: passed after fixing hydration ARIA semantics, modal focus return, and settings feedback.
- Additional corrupted-storage preservation/reset regression: passed. Food/backup and demo-isolation tests reran successfully after the storage change.
- PWA offline test reran successfully after build dependency updates.
- npm audit (including development dependencies): 0 known vulnerabilities at the final audit.
- App responds with HTTP 200 on localhost and the machine's non-loopback interface, bound to 0.0.0.0:3000.
- Cloud preview launched through the managed restart-on-wake launcher. Uses a production build, so source changes require `npm run build` to update the served app.

## Browser coverage

1. Change weights/reps, log a set, pause rest, reload draft, finish a session, verify volume/record and reuse previous weight.
2. Save a meal and water, reload, save profile, export/reset/restore a backup and remove a meal.
3. Demo changes leave personal entries untouched; invalid backup files are rejected.
4. Wait for service-worker control, turn networking off, reload, change water and reload again; verify standalone manifest and maskable icon.
5–8. Navigate all four main destinations at 320, 390, 768 and 1440 CSS pixels. No horizontal overflow and no axe WCAG A/AA findings in the checked screens.
9. Add a body-weight entry, audit the workout dialog, dismiss with Escape and verify focus returns to the opener.
10. Corrupt stored JSON, confirm it is preserved rather than overwritten, then explicitly reset and verify valid storage is restored.

Screenshots: `arete-1440.png` and `arete-390.png`. Both were inspected visually. The assets, layout and clean empty states are intentional; the live demo gives an optional populated view.

## Scope of evidence

Automated axe checks are not a complete accessibility certification. iOS Safari, macOS Safari, Android hardware, VoiceOver/TalkBack, installed standalone launches, external browser authentication for the owner-only Cloud link and long-term storage eviction were not tested. There is no backend, account or health integration to test. Kabi native behavior was not tested.

The build emits a harmless third-party Zod comment-annotation warning; bundling completes successfully. The Workbox glob override is documented in `THIRD_PARTY.md`; its generated precache and offline behavior were verified. Dependencies are locked, and future upgrades should repeat the affected tests.
