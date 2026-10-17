# Homepage title SplitText review — 2026-10-17

Originally reviewed locally, then published as version 4 on 17 October 2026. Baseline: published commit
`84e7983a543c8492fe1fb85c37cd570eaad638eb`.

## Minimal integration

The website is buildless HTML/CSS/JavaScript with GSAP 3.15.0 and ScrollTrigger.
The separate `react-bits-demo` uses Vite/React, npm and the official JS/CSS React Bits
SplitText component. Environment inspected: Node 24.20.0, npm 11.19.0.
The user chose native GSAP SplitText, so the website keeps its stack and does not copy
the React component, demo styling, React runtime or @gsap/react dependency.

Only “The Christmases we keep.” changes its entrance:

| | Before | After |
| --- | --- | --- |
| Title | Entire heading rises together | Four words enter in reading order |
| Desktop | 22px, .7s | 18px, .58s per word, .055s stagger |
| Mobile | 12px, .5s | 9px, .44s per word, .03s stagger |
| At rest | Original heading | Exact original heading restored |

The first word starts at the existing .06s timeline label. The last finishes at
.805s desktop / .59s mobile. The existing image, supporting sentence and CTA timing
is unchanged; the full hero timeline still finishes at 1.05s / .75s.

The old whole-heading tween is replaced, not layered underneath the word tweens.
Words use transform/opacity only. Splitting inside the three original row spans
retains responsive line breaks and kerning inside words; normal text flow handles
font loading and viewport changes without measured line widths. CSS row selectors
now target direct children so they cannot affect the temporary word wrappers.

The full heading has one accessible label during the animation, with split rows
hidden from the accessibility tree. Completion, media changes and page lifecycle
cleanup restore the original markup and ARIA. Focus or pointer press on the CTA
finishes the entrance immediately. Reduced motion skips splitting and animation;
missing SplitText falls back to a whole-heading entrance.

The original GSAP 3.15.0 SplitText distribution is copied from the demo's installed
official `gsap` package, with its license banner retained. Added plugin: 7,732 bytes
raw / 3,642 bytes gzip. It loads only on the homepage. The demo is unchanged.

## Local preview

From the `malie-kai` directory run `node tools/preview-splittext.mjs`.

- Comparison and replay: http://127.0.0.1:52190/
- Updated website: http://127.0.0.1:52190/after/
- Frozen baseline: http://127.0.0.1:52190/before/

The baseline is preserved at `../../.taste-skill/splittext-baseline`, outside `dist`.
The comparison tooling is not part of the deployed website.

## Taste review

Targeted refinement of the approved design; no new art direction or imagery.

ROUND 1
Seen in one second: the Christmas keepsake tree and its large Alike headline.
Idea (one sentence): the familiar Christmas headline arrives a word at a time, without changing the composition.
Live thing: the title sequence and real Christmas product navigation.
Layout words by section: hero=full-bleed desktop / stacked mobile; all other sections retained.
Scores: design 7 · usability 8 · creativity 7 · content 8 → overall 6.5 after caps.
Caps applied: approved three-line desktop heading and existing album shadows; whole-page still-page warning.
Top three problems (most visible first), each with the screenshot it shows in and the fix:
1. No new title collision or crop problem in desktop/tablet/mobile fold captures; no layout change warranted.
2. During-entry captures show no shifted rows or clipped letters; preserve word-level splitting and short travel.
3. Existing cream palette, varied type scale, no video and limited whole-page motion warnings remain outside this title-only scope.

## Impeccable and functional verification

The implementation remains coherent with the approved site. Desktop and mobile
Impeccable rendered scans returned zero findings. Taste source lint: zero FAIL/WARN;
rendered inspection: zero FAIL after the existing headline/shadow/small-text allowances.
The four remaining Taste warning categories are the baseline choices noted above.

Targeted health score: accessibility 3/4, performance 4/4, theming 3/4,
responsive 3/4, implementation integrity 4/4 — **17/20**. This is not a full-site
WCAG certification; physical devices, Safari and assistive-technology speech remain untested.

24 automated checks passed, plus browser interaction checks:

- 1440, 768, 390 and 320px: exact baseline layout, fonts and colors during and after splitting; no horizontal overflow.
- Four words, no competing parent-heading tween; original HTML/ARIA restored after completion.
- Reduced motion on load and enabled during entrance; resizing during animation; deep links; missing-plugin fallback.
- No JavaScript exceptions. CTA focus ends motion immediately; Tab focus is visible and Enter opens the Christmas product page.
- Mobile Menu opens and Escape closes it. Comparison selection and replay work.
- At 4× CPU slowdown in Chromium mobile emulation: CLS 0; no sampled frame interval above 50ms; no remaining hero layers or word wrappers. This is not a physical-device frame-rate guarantee.
- Generator, syntax checks and all 220 local asset/link references across eight pages pass.

Evidence: `../../.taste-skill/splittext-qa/` and `../../.taste-skill/splittext-after/`.
No unresolved functional issue was found within this title-only scope.
