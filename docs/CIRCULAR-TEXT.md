# Footer CircularText

The user-selected footer logo is replaced with a native adaptation of the supplied React Bits CircularText source. The shared footer changes on all eight pages; the original header logo, page content, product materials and existing GSAP animations are unchanged. No React or Motion dependency is added.

## Appearance and behavior

- Text: `Malie Kai`, repeated twice with natural glyph spacing, `letterSpacing: 0.15`, `startAngle: -110`.
- Diameter: 150px; letters: 26px, existing Manrope 600; color: existing brand ink `#445443`.
- Clockwise rotation: one turn every 8 seconds. Hover accelerates toward 20× speed, shrinks toward 0.8 scale and tilts by up to 30 degrees.
- Pointer drag follows angular movement and coasts with bounded inertia. Dragging does not activate the underlying home link. A normal click or keyboard Enter still returns home.
- Touch permits horizontal dragging while retaining native vertical scrolling and pinch zoom.
- A separate 44px central button pauses/resumes autoplay. The home link pauses while keyboard-focused.
- Reduced motion stops autoplay, hover movement and inertia; deliberate manual dragging remains available. Offscreen, hidden-tab and page lifecycle events suspend frame scheduling.
- Static server-rendered letters and the home link remain usable if the script fails.

`tools/build-pages.mjs` owns footer markup. `dist/circular-text.css` owns appearance and static letter positions; `dist/circular-text.js` alone owns live ring/tilt transforms. Font widths are read together using untransformed layout measurements. Source attribution and license are under `dist/assets/vendor/react-bits/`.

## Verification

Validated at 1440, 1013, 390 and 320 CSS pixels in Chromium: no horizontal overflow or console errors; header logo remains intact; footer labels fit. Tested hover, pointer dragging, pause/resume, offscreen suspension, live reduced-motion changes in both directions, reduced-motion startup, script failure and the product-page home destination. Synthesized touch verified horizontal dragging and native vertical scrolling. In-app browser keyboard checks covered Space on the pause control and Enter on the home link.

The HTML generator and reference validator pass for all eight pages. Physical iOS/Android devices and Safari were not tested.

Local preview: `http://127.0.0.1:52188/#footer`.
