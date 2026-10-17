# Verification

## Approved homepage B — 17 October 2026

Promoted the user-approved B preview into `home-hero.css`, loaded only on the homepage with a content hash. The logo-derived sage background and gold action match the approved preview, and the existing Christmas scene blends into the background without a photo-card border. The hero switches to the supplied portrait at 700px. No animation code or dependencies changed; the collection, story, ocean promise and product pages are unchanged.

Compared rendered geometry, typography, colors, spacing, image fitting and masks against the approved preview at 1440, 1920, 1100, 820, 701, 700, 390 and 320px, plus 390px with reduced motion: all nine configurations match. No horizontal overflow or console errors. Keyboard Enter opens Christmas, and the return link restores Christmas selection. Cream on sage is 5.32:1; the dark action label on gold is 5.98:1. Eight HTML pages and 261 local references pass `node tools/validate.mjs`. Native Chromium visual inspection confirms the approved composition. Real-device Safari/Firefox were not tested.

Evidence is kept outside the deployable checkout in `.impeccable/previews/home-bolder-20261017/production-verification.json` and the accompanying screenshots in the parent workspace.

Tested in the Codex in-app Chromium browser on 17 October 2026.

- Homepage and six product pages, plus a recovery page: 215 local file/anchor references validated by `node tools/validate.mjs`.
- Responsive views at 1536, 768, 390 and 320 CSS pixels. Final document scroll width equals client width at every tested size.
- Expanded 320px mobile menu: complete labels, no horizontal overflow, content begins below the menu. Escape closes it and returns focus to the menu button. Selecting a navigation link closes it.
- Christmas entry opens its detail page; collection return and next-product destinations are valid.
- Images use responsive WebP variants, dimensions and deferred loading below the hero. Fonts are local WOFF2 with included OFL licenses.
- No console errors in the tested flow. Product content and navigation remain in HTML when JavaScript is unavailable; the mobile navigation is visible before enhancement.
- Reduced-motion preferences disable smooth scrolling and hover transitions. Keyboard focus is visible.

Visual fixes include preserving complete product silhouettes, restoring serif album labels, moving story prose off the photograph, wrapping tablet hero copy inside its safe light area, and preserving story title/photo overlap on mobile.

The independent review scored all five rendered-quality findings resolved. Its overall disposition remains `fix` solely because automatic workflow closure is still incomplete; this is not a whole-workflow pass.

User follow-up: album photographs now use soft rounded corners (16px desktop, 12px at narrow widths). Verified at the user's 1498px viewport and 390px mobile width; the six original product silhouettes remain complete.

## Story layout update — 17 October 2026

Replaced the earlier birthday/overlapping-title story with the user-supplied editorial reference: two-part introduction, generated landscape dinosaur scene, and overlapping deep-green note. Five-photo wording is local to Dinosaur; the concept caption marks Leo as an example. The Christmas hero, rounded album, ocean pledge and existing product pages are preserved.

The tested flow was Our story navigation → editorial feature → keyboard Enter on Explore the dinosaur design → Dinosaur detail page → Our story return link. Verified in the Codex in-app Chromium browser at 1498, 1024, 768, 390 and 320 CSS pixels. Document scroll width matched client width throughout. All images loaded; no console warnings/errors appeared. The 44px CTA has a visible 3px cream keyboard outline. Panel text contrast is 11.25:1. Source inspection confirms that perspective movement is restricted to fine-pointer/no-reduced-motion media queries. Keyboard focus activated the expected transform in the browser; reduced-motion OS emulation was not available in this browser tool.

The generated photograph has exactly five openings and retains the complete product silhouette. Responsive WebP variants are 59–197 KB. The heading and panel are live HTML. Independent image/source review passed desktop, intermediate, 390px and 320px layouts with no material fixes remaining. The mechanical layout scan reports no story findings; its existing ocean warning is a false positive from absolutely inset copy (6.5%/7% from the edge), outside this change. Eight HTML pages and 216 local references pass the validator. Source diff whitespace check passes.

Intentional reference adaptations: the supplied brand fonts stay; a newly generated 3:2 landscape replaces the reference bitmap; narrow layouts stack with a 16–24px overlap and move the concept caption below the joined composition. Screenshots are in the parent workspace under .impeccable/review/story-editorial/. Safari, Firefox and a physical touch device were not tested.

## Verification limits

Only the Chromium browser was exercised; Safari and Firefox have not been tested. Ordering is deliberately outside this brand-showcase release.

The Impeccable automatic workflow remains at its asset/plate stage: its PNG-only gate does not accept the site's WebP assets, and a separate component-approval receipt was not collected after the user authorized coding. Do not describe the complete automatic gate sequence as passed. Independent rendered review and first-viewport comparisons are recorded in the parent workspace's `.impeccable/review/` directory.
