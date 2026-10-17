# Homepage Staggered Menu

The homepage's three top-right navigation links are grouped into a React Bits StaggeredMenu adaptation. The existing buildless HTML/CSS/JavaScript stack and local GSAP are retained. Product-detail navigation, the supplied header logo, hero, collection, story, ocean commitment and CircularText footer are unchanged.

The source supplied by the user is adapted in `dist/staggered-menu.js` and `dist/staggered-menu.css`; `tools/build-pages.mjs` generates the homepage-only markup and assets. Attribution is recorded in `dist/assets/vendor/react-bits/staggered-menu-source.json`, alongside the retained license.

## Design and motion

- Closed control: `Menu +`, existing Manrope and brand ink. Existing logo size and header spacing remain intact.
- Right drawer: forest `#243f34`; two staggered underlays: sage `#c6cfbd` and moss `#64715e`; text: existing cream `#fffdf7`; focus/hover accent: muted gold `#e2c38c`.
- The existing Alike display font carries the three original link labels. No example social links, item numbers or extra destinations are added.
- Panel width: `min(590px, 54vw)`; full screen below 701px. Compact-height layout supports landscape phones.
- Opening: underlays 0.45s with 0.07s stagger; panel 0.56s starting at 0.12s; masked labels 0.7s with 0.09s stagger, starting at 0.24s. Mobile timing is 82% of desktop. Closing is 0.28s.
- A single interruptible GSAP timeline owns all animated transforms, toggle color and scrim opacity. Existing hero/gallery animations target separate elements. Layer promotion is limited to active transitions.

## Interaction and resilience

Native modal dialog makes the background inert; explicit Tab/Shift+Tab cycling keeps keyboard focus within the menu. Escape, the close button and the desktop backdrop dismiss it. Dismissal restores focus to the trigger. Choosing a link closes the panel, releases the temporary scroll lock, follows the native fragment link and focuses its destination section. Keyboard interaction can complete the entrance immediately.

Reduced motion opens and closes immediately, including a preference change during animation. If GSAP is unavailable, an immediate menu still works. If the menu script or native dialog support is unavailable, the original three header links remain visible. Scrollbar compensation preserves the page's width while the panel is open without leaving a reserved gutter at the edge of the modal.

## Verification

Checked 1440×900, 1013×900, 768×900, 390×844, 320×568 and 667×375. Browser tests cover layout, page stability, focus cycling, background inertness, Escape during entrance, backdrop dismissal, all three destinations, live reduced-motion changes, synthesized touch and script/dependency failure. In-app browser checks confirm the final mobile layout and actual keyboard navigation. Main and footer markup are byte-identical to the previous version; product pages remain unchanged.

Physical phones and Safari are not verified. Local preview: `http://127.0.0.1:52188/`.

Final result: 39 browser checks passed. Desktop and mobile Impeccable URL scans reported no findings; the expanded drawer was reviewed in the browser. Cream text on forest measures 11.25:1 contrast, and the muted-gold focus/hover accent measures 6.77:1. All eight generated HTML pages and 234 local references validate.
