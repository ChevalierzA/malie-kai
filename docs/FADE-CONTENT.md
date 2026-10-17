# Focus reveals

The supplied React Bits FadeContent example is adapted to the existing static site using the locally vendored GSAP 3.15.0 and ScrollTrigger. No React runtime, build dependency, layout wrapper, copy, font or image changes are introduced.

## Motion settings

- Effect: a lighter `focus` reveal, revised following the user's request for quicker readability.
- Desktop: opacity .4 → 1 in .4s; blur 4px → 0 in .35s; scale .985 → 1 in .8s. Ease: `power2.out`.
- Phones/coarse pointers: opacity .7 → 1 in .25s; blur 1px → 0 in .18s; scale .995 → 1 in .45s.
- Stagger: .05s on desktop, .03s on phones (.025s between hero words). Blur clears before the small settling motion finishes.
- Trigger: top reaches 90% of the viewport (`threshold: .1`). Once only, with no exit, scrub, pinning or scroll replacement.
- Hero words keep the existing SplitText structure, with the same focus timing inside the original entrance timeline. The full-bleed Christmas image retains its small settling zoom; large Christmas and ocean backgrounds stay clear to avoid edge artifacts and unnecessary large blur layers.

## Coverage and ownership

| Surface | Reveal target | Existing motion retained |
| --- | --- | --- |
| Hero | Split words, intro and CTA | One hero timeline; no second reveal controller |
| Collection | Heading children, gallery outer layer | Accordion owns panel flex and media position |
| Story | Intro children, photo image, note children and caption | Photo wrapper keeps its hover tilt |
| Ocean | Copy children | Background image stays clear |
| Footer | Brand wrapper, navigation and copyright | CircularText owns its inner rotation and tilt |
| Six detail pages | Product image, copy children, next-product navigation | Original links and responsive composition |
| 404 | Recovery content | Original recovery link |

The header, navigation dialog, menu labels and controls are excluded. Gallery sizing now reads the untransformed CSS width. Its cleanup clears only gallery-owned styles, so it does not remove the reveal's transform during a breakpoint change.

## Accessibility and lifecycle

The unenhanced HTML is visible. GSAP or ScrollTrigger failures leave content readable. Opacity is used without `visibility:hidden` so links remain in the tab order. Focusing or pressing within a reveal finishes it synchronously before the interaction proceeds. Hash navigation reveals its destination immediately.

Reduced-motion startup skips reveals; changing the preference during playback clears all pending reveal styles and triggers. Page exit, BFCache restoration and printing keep content visible. Fast scrolling finishes passed scenes. Finished scenes release filters, transforms, `will-change` and their ScrollTriggers.

## Local review

- Current site: `http://127.0.0.1:52188/`
- Before/after motion comparison: `http://127.0.0.1:52192/`
- Start comparison: `node tools/preview-focus.mjs` from the site folder. The frozen pre-change site is in the workspace's `.taste-skill/fade-content-baseline` folder; it is a local review artifact, not a published asset.
- Static generation: `node tools/build-pages.mjs`; reference checks: `node tools/validate.mjs`.
- Browser check script and results: workspace `.taste-skill/check-fade-content.mjs` and `.taste-skill/fade-content-qa/`.

Verification on 2026-10-17: 75 browser checks passed across 1440×900, 390×844 and 320×568. Four additional checks passed for touch selection, resizing the gallery, printing and completing the phone reveal under 4× CPU throttling. The final section geometry, type and colors match the frozen baseline at all three sizes. Static validation covered 8 pages and 257 references without errors; Impeccable desktop and mobile scans returned no findings. The in-app browser also confirmed Enter operates the footer pause button.

The subsequent faster/lighter timing revision passed 24 focused browser checks: hero readability at 380ms on both phone widths and 700ms on desktop, gallery clarity at 300ms on phones and 450ms on desktop, completion/cleanup, keyboard focus, detail image clarity, reduced-motion startup and live changes. No runtime errors or horizontal overflow were observed. Results: workspace `.taste-skill/quick-focus-qa/results.json`.

All browser measurements are desktop Chromium and emulated mobile sizes. Physical iOS/Android devices have not been tested.
