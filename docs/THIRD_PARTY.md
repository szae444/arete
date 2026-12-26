# Tools, skills and asset provenance

## Installed design skills

- **frontend-design**, Anthropic skills repository: https://github.com/anthropics/skills/tree/main/skills/frontend-design
  - Installed at `.agents/skills/frontend-design/SKILL.md`, with the upstream `LICENSE.txt` (Apache-2.0).
  - Remote main commit recorded during setup: `719bc4d770751e89b8937629f83a2f87bcdef070`.
- **apple-liquid-glass**, xenitV1 Liquid Glass skill repository: https://github.com/xenitV1/liquid-glass-skill
  - Installed at `.agents/skills/liquid-glass/SKILL.md`, with `LICENSE` (MIT), `references/`, and `assets/`.
  - Applied its two-layer content/chrome model, specular rim lighting, scroll edge effect, sidebar background extension, and reduced-transparency / `@supports` fallbacks.
- **impeccable**, Paul Bakaus's high-craft frontend design skill: https://github.com/pbakaus/impeccable
  - Installed at `.agents/skills/impeccable/SKILL.md`, with `LICENSE` (Apache-2.0).
  - Applied its anti-generic layout discipline, visual hierarchy, and intuitive flow principles.

## Selected upstream projects

Installed as official npm releases with a lockfile, rather than duplicating entire source repositories inside the application:

| Project | Purpose | Upstream |
| --- | --- | --- |
| React / React DOM | Component state and rendering | https://github.com/facebook/react |
| TypeScript | Static type checking | https://github.com/microsoft/TypeScript |
| Vite / plugin-react | Development and production build | https://github.com/vitejs/vite |
| Lucide React | Consistent open-source UI icons | https://github.com/lucide-icons/lucide |
| Zod | Validate saved data and imported backups | https://github.com/colinhacks/zod |
| vite-plugin-pwa | Manifest and service worker integration | https://github.com/vite-pwa/vite-plugin-pwa |
| Workbox | Generated offline asset caching | https://github.com/GoogleChrome/workbox |
| Playwright | Repeatable browser workflow checks | https://github.com/microsoft/playwright |
| axe-core / Playwright | Automated accessibility checks | https://github.com/dequelabs/axe-core |
| sharp | Rasterize original install icons | https://github.com/lovell/sharp |
| Prettier | Consistent source formatting | https://github.com/prettier/prettier |
| js-rich-body-highlighter | Detailed 3D-shaded anatomical human muscle map (MIT) | https://github.com/crmapache/js-rich-body-highlighter |
| @mlc-ai/web-llm | Optional on-device WebGPU Local LLM runtime | https://github.com/mlc-ai/web-llm |

Exact installed versions and declared licenses are in `DEPENDENCIES.json`; the complete dependency graph is fixed in `package-lock.json`. Licenses are included with installed packages. The Workbox build dependency uses an explicit `glob` override to 15.x to avoid the known advisories in the older transitive version. The production precache build and offline test were rerun after that change. sharp was updated to 0.35.6. Audit results are point-in-time, not a permanent security guarantee.

## Original assets

- `public/mark.svg`: custom Arete A symbol drawn for this project.
- `public/training.svg`: original vector still life of a dumbbell, bottle and training space.
- `public/icon-192.png`, `icon-512.png`, `icon-maskable.png`, `apple-touch-icon.png`: generated from the original mark with `npm run assets`.
- UI uses operating-system fonts. No downloaded Apple fonts, SF Symbols, Kabi images, stock photography, or external font requests are used.

Public reference snapshots remain in the private workspace research directory and are excluded from the portable archive and Git. The delivered app only includes the original assets and dependency-provided icons.
