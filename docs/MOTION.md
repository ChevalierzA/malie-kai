# Homepage motion review — 2026-10-17

Local review only. Nothing from this pass has been deployed.

## Scope and baseline

Baseline: Impeccable page at commit `707558bfd7aef7a132a2e6d5a4d9c4742fe3354e`.
Only the Christmas hero and `#collection` memory album receive animation.
Layout, copy, images, Alike/Manrope fonts, palette, rounded photos and album angles are retained.
The story/ocean sections and product detail pages are unchanged. `docs/PRODUCT.md` remains the content authority.

Inspection found static HTML/CSS/JavaScript, a Node HTML generator, self-hosted fonts and images,
and an existing vanilla mobile menu. No React, package manager dependency graph or animation library existed.
CSS already controlled photo hover rotation/lift, CTA arrow movement and story-photo hover.

## Changes and ownership

| Area | Before | After | Property owner |
| --- | --- | --- | --- |
| Hero image | Static | One gentle scale settle, 1.025 → 1 desktop / 1.012 → 1 mobile | GSAP image transform |
| Hero words and CTA | Static | Short ordered rise with partial opacity; finishes within 1.05s desktop / .75s mobile | GSAP outer element transform/opacity |
| Album | CSS hover only | Each photo and caption settles into place once as it enters the viewport; .8s desktop / .5s mobile | GSAP outer `figure` transform/opacity |
| Photo hover | Existing tilt/lift | Retained | CSS inner `.memory-photo` transform |
| CTA arrow hover | Existing slide | Retained | CSS inner `svg` transform |

No element/property has competing GSAP and CSS animation owners. No pinned sections, scrub,
wheel/touch cancellation, scroll replacement, continuous effects, shaders or added React runtime.
CSS `aspect-ratio: auto …` reserves space before lazy photos load while retaining their natural final ratios.

GSAP core and ScrollTrigger **3.15.0** are vendored and loaded with ordered `defer` scripts only on the homepage.
Together they are 117,502 raw bytes, 46,423 bytes with gzip (actual transfer compression depends on hosting).
Original license banners and provenance are retained in `dist/assets/vendor/gsap/source.json`.

React Bits' [Animated Content](https://reactbits.dev/animations/animated-content) was considered.
Its [official implementation](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/AnimatedContent/AnimatedContent.jsx)
requires React hooks. This project instead implements the entrance idea directly with vanilla GSAP;
no React Bits source or dependency was copied into the site.

`gsap.matchMedia()` handles mobile and reduced motion. Enabling reduced motion immediately reverts
tweens and triggers, with no replay when disabled. The two affected hover movements are disabled too.
Pointer press or keyboard focus immediately completes an entrance, keeping actions stable.
Completed layers release `will-change`; completed product triggers are removed. Page lifecycle cleanup
and breakpoint reversion avoid duplicate listeners/triggers. Missing GSAP or JavaScript leaves visible content.

## Design-taste review

This is a targeted refinement of an approved design, so no new direction was drawn.
The user's instruction to retain the baseline overrides house-style suggestions to change its typography,
cream background, album shadows or other sections. No added decoration or content was necessary.

ROUND 1
Seen in one second: the Christmas tree photo frame beside its large serif headline.
Idea (one sentence): family memories arrive like photographs being placed in an album.
Live thing: real product navigation and photo hover; no entry rhythm yet.
Layout words by section: hero=full-bleed / collection=staggered album.
Scores: design 7 · usability 8 · creativity 7 · content 8 → overall 6.0 after caps.
Caps applied: raw baseline inspector FAIL findings; existing three-line desktop title and resting photo shadows.
Top three problems (most visible first), each with the screenshot it shows in and the fix:
1. Hero has no entrance sequence (`motion-before/desktop-fold.jpg` + baseline motion probe): add a short image/words/CTA timeline.
2. Album has no arrival rhythm (`motion-before/desktop-page-01.jpg` + baseline motion probe): reveal the outer figures once, preserving inner hover ownership.
3. Reduced motion still permits an instantaneous hover displacement: retain original photo angles and stop the hero arrow movement in that mode.

ROUND 2
Seen in one second: the same Christmas frame, now with a quiet entrance.
Idea (one sentence): photographs settle into the existing family-memory album.
Live thing: sequential hero, individual scroll reveals, product links and existing hover feedback.
Layout words by section: hero=full-bleed / collection=staggered album.
Scores: design 7 · usability 8 · creativity 7 · content 8 → overall 6.5 after caps.
Caps applied: retained three-line desktop title and photo shadows; whole-page `still-page` warning caps design at 7.
Top three problems (most visible first), each with the screenshot it shows in and the fix:
1. Initial tablet inspection showed already-visible cards waiting for the first scroll (`motion-after/tablet-fold.jpg`, corrected capture now replaces it): attach ScrollTrigger after timeline content and allow a negative start; verified fixed.
2. Early trigger geometry preceded lazy image sizing: reserve each image's ratio, keeping final geometry identical; verified fixed at four widths.
3. Remaining cream/type-size/no-video/limited-motion house-style warnings are deliberate baseline/scope exceptions, not reasons to animate or redesign other sections.

Final visual review found no further issue within the two authorized regions. The 6.5 house-style cap is
reported without inflating it; changing the approved title/shadows merely to raise this score would violate scope.

## Verification

35 targeted checks passed: 32 main checks plus 3 early-input/focus checks. Evidence lives in
`../../.taste-skill/motion-qa/`; inspection screenshots/reports are in `../../.taste-skill/motion-after/`.

- Real Chrome rendering at 1440×900, 768×1024, 390×844 and 320×740: no horizontal overflow or JS exceptions.
- At rest, measured hero/album geometry, text, font, size, colors and radii match the pre-edit snapshot at all four widths.
- Scroll completes all reveals, removes triggers and temporary layer hints; tablet first-row cards play without a wheel event.
- Native mobile touch swipe works; resize, reduced motion before load and enabled mid-entry, blocked libraries and disabled JavaScript remain usable.
- Early CTA pointer press completes its timeline immediately; keyboard focus exposes a pending product; reduced-motion focus retains its original photo angle.
- In-app browser: Christmas CTA, detail-page return, Dinosaur link, mobile Menu/Escape, before/after buttons, product-jump and hero replay verified.
- CPU-throttled Chrome mobile emulation (4×): CLS 0, no sampled frame interval over 50ms, one 57ms long task during startup. This is desktop emulation, not a physical-device frame-rate guarantee.
- Inspector after baseline allowances (`headline-lines,shadow,small-text`): zero FAIL, four retained whole-page WARN categories. It observed 10 animated elements: four hero elements and six figures. No extra effects were added to satisfy its whole-page motion quota.
- Baseline static lint findings (existing shadows, ocean readability gradient and detail-page divider) were retained. New motion file lint: zero FAIL/WARN.
- HTML/reference validator: eight pages, 219 references, zero errors. Build, JavaScript syntax and Git whitespace checks passed.

## Local review

Run `node tools/preview-motion.mjs` from the project directory.
Open **http://127.0.0.1:52189/** to switch the frozen baseline and current implementation, replay the hero,
or jump to the album. **http://127.0.0.1:52189/after/** opens the current website alone.
The comparison uses `../.taste-skill/motion-baseline`, captured before this pass. Both URLs are local to this computer.

The existing hosted site remains public at https://malie-kai.itzzz9.chatgpt.site/.
An anonymous HTTP request returned 200 and the complete baseline HTML on 2026-10-17.
The new motion has not been published there.
