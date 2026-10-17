# Collection accordion — 17 October 2026

The user requested publication of the approved SplitText version, then integration
of React Bits Accordion Gallery into the existing collection. SplitText was published
as version 4 before starting the gallery update.

## Implementation

Official reference: https://reactbits.dev/components/accordion-gallery

Adapted the official JavaScript/CSS source at React Bits commit
`310fc737fadcaa149a4e06fb088fc95332dc8bfb` to the existing buildless site. The original
component uses React hooks and GSAP; this implementation keeps its GSAP expansion
and media-positioning approach without adding a React runtime. Attribution and the
MIT + Commons Clause license are distributed in `dist/assets/vendor/react-bits/`.

The six supplied product images, names and detail pages are retained. Homepage hero,
story and ocean content remain unchanged. The former memory album becomes one
horizontal accordion on desktop and a vertical accordion on phones.

| Parameter | Custom value |
| --- | --- |
| Initially expanded | Birthday |
| Desktop expansion | 38% of available panel width |
| Narrow desktop/tablet expansion | 46% when gallery width is under 800px |
| Desktop height | 480–600px, based on gallery width |
| Phone height | Full product panel plus five 64px collapsed rows |
| Gaps | 12px desktop / 10px phone |
| Corner radius | 16px desktop / 12px phone |
| Duration | .55s desktop / .38s phone |
| Easing | power3.out |
| Parallax | .12 desktop / 0 phone |
| Grayscale / tilt | Off, preserving product color and proportions |

Complete images use `object-fit: contain` in expanded panels. Collapsed panels show
cropped previews. Product names remain visible. Expansion buttons and Explore links
are separate, so the first phone tap selects a product without navigating away.
Tab, arrow keys, Home and End work; inactive links are inert. Reduced motion switches
panels immediately. With GSAP unavailable, all six product links remain in a static grid.

GSAP alone owns flex growth and media transforms. Flex growth is a bounded layout
animation across six panels, needed for the accordion; the gallery's overall height
stays constant during selection. There is no scroll interception, pinning, autoplay,
grayscale filter or permanent will-change hint. The old album reveal code and now
unused ScrollTrigger script load were removed. Hero SplitText timing is unchanged.

## Review and checks

Reviewed desktop, tablet and mobile renders. The palette, Alike/Manrope typefaces,
rounded photo edges and original product photography remain consistent with the site.
Tablet product sizing was increased after the first visual pass.

Impeccable's desktop and 390px rendered scans returned no findings. Browser checks
cover 1440, 768, 390 and 320px, image loading, overflow, captions, 44px minimum controls,
product navigation, keyboard selection, rapid switching, reduced motion, missing-GSAP
fallback and synthesized mobile touch/swipe. The hero's dimensions, fonts and colors
match version 4 at every tested width. No runtime exceptions were observed.

Evidence: `../../.taste-skill/accordion-qa/`, with audit outputs beside that folder.
These checks use Chromium desktop/mobile emulation; physical iOS and Safari are not
verified. No unresolved functional issue was found in this scope.

## Local comparison

Run `node tools/preview-accordion.mjs` from the project directory.

- Comparison: http://127.0.0.1:52191/
- Current gallery: http://127.0.0.1:52191/after/#collection
- Version 4 baseline: http://127.0.0.1:52191/before/#collection

The baseline snapshot is outside deployed files at `../../.taste-skill/accordion-baseline`.
