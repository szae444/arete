# Reference research and product decisions

## What was reviewed
- Kabi's public homepage: https://trykabi.com/
- Its linked public stylesheet: https://trykabi.com/home.css
- Apple Human Interface Guidelines: accessibility, layout, typography and tab bars, via Apple's public documentation JSON.
- Name meanings from Wiktionary: https://en.wiktionary.org/wiki/arete ; https://en.wiktionary.org/wiki/yugto ; https://en.wiktionary.org/wiki/habi . User selected Arete.

The downloaded reference HTML and CSS are private research snapshots, not application assets. Kabi's native app was not installed or tested. Browser screenshot capture of the public reference was blocked by the environment's browser certificate trust; text and CSS were retrieved successfully through the configured HTTP client. No certificate verification bypass was used. Features below are Kabi's public claims, not verified product-quality or market-ranking claims.

## Kabi's product model
Kabi presents five connected loops: plan a routine, perform and log a workout, record food, inspect accumulated progress, and share completed work. Its value proposition is operational rather than aspirational: previous weights and reps reduce memory load during exercise, rest timers reduce task switching, and history makes the next session actionable.

The public site advertises:
- Reusable workouts, previous values, automatic rest timers, personal records.
- 300+ exercises with rotatable 3D demonstrations, primary and secondary muscles, recovery and balance reports.
- Calories/macros, barcode and photo entry, hydration targets and fasting timers.
- Weekly sets, volume, duration, personal records, nutritional target comparison.
- Social workout posts, images, likes, comments and saved posts.
- Strength scores, streak badges, plate calculator and a training-aware chat assistant.
- Native health integrations, offline logging, Apple/Google sign-in, cloud backup and deletion.

The resulting information hierarchy is: an immediate next action, contextual data during performance, then longer-term reflection. Arete adopts this sequence. It intentionally leaves the social and AI layers out of the first local-first release.

## Visual analysis from published structure and styles
Kabi's site uses a near-black canvas (#050505), nested dark surfaces (#121212 and #1c1c1e), near-white type, muted gray (#8e8e93), orange (#ff6e42), lime (#d5ff00), yellow and leaf green. Unbounded serves as display typography. Large native-phone frames, tall interface screenshots, large headings, compact feature lists and statistic cards provide evidence for each claim. Repeated download buttons lead to the native stores.

That marketing layout is not an app navigation system. Translating the page literally would put download buttons and promotional sections where people need a training log. Arete therefore translates the workflow rather than the landing page: four stable destinations, a prominent next workout, daily food totals and an immediately reachable entry flow.

## What Arete borrows and changes
- Repetition is the key unit: choose a routine, use previous loads, log individual sets, finish, and review.
- Finished sessions, not arbitrary counters, drive volume and personal bests.
- Three fixed routines make the first session available immediately. A custom routine builder is a future milestone, not a hidden unfinished control.
- Manual nutrition totals work without an API or inferred precision from an image. Calories remain independently entered from macros to allow food-label rounding.
- Water has explicit add and subtract controls; no gesture-only interaction.
- Empty states show genuine zero values. A visibly marked demo is separate from stored personal data.
- A soft blue-gray palette and original still-life artwork differentiate Arete from Kabi's dark native-marketing aesthetic.

## Apple HIG translated to a web implementation
- Stable, labeled destinations: desktop sidebar and phone bottom navigation.
- Keyboard-operable semantic controls; a native dialog traps focus and restores the opening control on dismissal.
- Touch controls target 44 CSS pixels. Text uses platform fonts, relative sizing, and browser zoom without user-scalable restrictions.
- Layout reflows from 320px upward. Bottom navigation respects safe-area insets.
- Color is supplemented by text, check marks and numbers. No essential information exists solely in an animation.
- Reduced-motion and increased-contrast preferences are honored.
- Destructive workout/data resets require confirmation. Data can be exported and restored with validation.

This is HIG-informed web behavior, not an Apple certification or a claim of complete native parity. A PWA cannot directly use HealthKit or most native health APIs without a separately built native integration.

## Next milestones
1. Real-device iOS Safari / Android Chrome installation and VoiceOver/TalkBack validation.
2. Custom routines, exercise selection and per-exercise notes.
3. User-initiated account/sync design, with conflict handling, consent and deletion.
4. Optional food database integration with provenance and portion units.
5. Native companion only if health integrations become required.
