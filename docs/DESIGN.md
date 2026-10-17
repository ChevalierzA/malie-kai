---
name: Malie Kai
description: A warm photographic memory album for family keepsake frames.
colors:
  paper: "#fdfcf8"
  chrome: "#f7f4ef"
  ink: "#445443"
  photo-ink: "#263433"
  story-green: "#243f34"
  muted: "#64715e"
  green: "#475746"
  green-hover: "#354732"
  white: "#fffdf7"
  focus: "#956033"
  photo-mat: "#e7e1d6"
  detail-mat: "#eae5db"
  divider: "#cbd0c3"
  footer-divider: "#e1e2d8"
typography:
  display:
    fontFamily: "Alike, Georgia, serif"
    fontSize: "clamp(50px, 6.51vw, 110px)"
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Alike, Georgia, serif"
    fontSize: "clamp(40px, 4.4vw, 68px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Alike, Georgia, serif"
    fontSize: "clamp(32px, 4.4vw, 68px)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.035em"
  caption:
    fontFamily: "Alike, Georgia, serif"
    fontSize: "clamp(20px, 2.1vw, 32px)"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
  button:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(16px, 1.65vw, 25px)"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  button: "25px"
  button-compact: "20px"
  photo: "16px"
  photo-narrow: "12px"
spacing:
  small-icon-gap: "12px"
  caption-gap: "20px"
  grid-gutter: "24px"
  content-gap: "32px"
  footer-nav-gap: "40px"
  footer-gap: "48px"
  album-row-gap: "64px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "16px 30px"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
    textColor: "{colors.white}"
  button-primary-compact:
    backgroundColor: "{colors.green}"
    textColor: "{colors.white}"
    rounded: "{rounded.button-compact}"
    padding: "14px 22px"
  navigation-link:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "10px 0"
  navigation-link-narrow:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "10px 4px"
    width: "100%"
  menu-toggle:
    textColor: "{colors.ink}"
    padding: "12px 0 12px 16px"
  memory-photo:
    backgroundColor: "{colors.photo-mat}"
    rounded: "{rounded.photo}"
    width: "100%"
  memory-photo-narrow:
    rounded: "{rounded.photo-narrow}"
  memory-caption:
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    padding: "0 0 0 12px"
  text-link:
    textColor: "{colors.ink}"
    padding: "10px 0"
---

# Design System: Malie Kai

## Overview

**Creative North Star: "The Family Memory Album"**

Malie Kai presents keepsake frames as photographs collected over time. Warm paper, muted green lettering, generous space, and slightly turned photographs make the site feel personal and considered. Product photographs supply the strongest color and material detail; the interface remains quiet around them.

Expressive serif headings and captions give the album its voice. Plain sans serif navigation and prose keep it easy to read. The original supplied logo remains the identity asset. The story composition joins a landscape dinosaur photograph to an overlapping deep-green editorial note beneath an open introductory row.

**Key Characteristics:**

- Warm paper with a subtly deeper header and footer.
- Alike headings and album captions paired with Manrope prose and controls.
- Photographs at their natural proportions, with rounded corners and light rotation within an open album grid.
- A landscape story photograph joined to a deep-green note; the overlap stays in background space.
- Small, purposeful hover responses and visible keyboard focus.

This is a scan of the implemented site, not a pre-build direction. The authoritative visual source is [the final stylesheet](malie-kai/dist/styles.css), including its last responsive overrides. [The page generator](malie-kai/tools/build-pages.mjs) supplies the shared component markup. Reviewed desktop and mobile captures under `.impeccable/review/` corroborate the composition; the source includes the later narrow-header height fix and user-requested album corner refinement.

## Colors

The palette combines near-white warm paper and subdued botanical greens, leaving seasonal color to the photographs. The frontmatter owns the exact values.

### Primary

- **Palm Green (`green`)** fills the principal action; **Deep Palm (`green-hover`)** darkens it on hover.
- **Leaf Ink (`ink`)** carries headings, body text, navigation, and image captions.
- **Photographic Ink (`photo-ink`)** deepens the hero's supporting text for contrast over the pale photograph.
- **Warm Bark (`focus`)** is a functional keyboard-focus accent, not a decorative accent.

### Neutral

- **Album Paper (`paper`)** is the page and collection ground.
- **Warm Ivory (`chrome`)** distinguishes the header and footer from the lighter album.
- **Soft Cream (`white`)** is the text color on the primary button and ocean photograph.
- **Quiet Sage (`muted`)** supports copyright and secondary continuation text.
- **Photo Mat (`photo-mat`)** and **Detail Mat (`detail-mat`)** sit behind photographs.
- **Sage Divider (`divider`)** and **Pale Divider (`footer-divider`)** mark the product-page continuation and footer boundaries.

The ocean section also uses a dark blue photographic fallback and a directional dark overlay. Those belong to that image treatment, rather than an additional interface accent family.

**The Photographic Color Rule.** Let the supplied photography carry the seasonal color; keep shared interface surfaces in the paper-and-green palette.

## Typography

**Display Font:** Alike, with Georgia and serif fallbacks.  
**Body Font:** Manrope, with Arial and sans serif fallbacks.

Both families are self-hosted WOFF2 files with swap loading. The shipped Alike face is regular (400), used for the story headline and editorial note without synthetic italic.

The pairing gives headings and product captions an album-like character while keeping instructions and navigation direct. There is no separate uppercase eyebrow, badge, or mono-label system.

### Hierarchy

- **Display** is the Christmas hero heading. Its desktop three-line arrangement uses the frontmatter display role; at the narrowest breakpoint, it reflows above the photograph with a slightly looser line height.
- **Headline** introduces the story in two lines above the photograph: “The same occasion. A new memory.”
- **Title** is the collection heading. The ocean and product-page headings are contextual Alike variants, not a second type family.
- **Caption** labels each linked album photograph in left-aligned Alike. The final cascade replaces the earlier small, centered sans serif captions.
- **Body** is Manrope with comfortable line spacing. Product-page prose is constrained to (34ch) on wide layouts and (42ch) on narrow layouts; story prose has its own responsive width.
- **Label** is restrained sentence-case navigation. Buttons retain sentence case and use the same sans serif family.

**The Two Voices Rule.** Use Alike for expressive headings and album captions; use Manrope for prose, navigation, and actions.

## Layout

The site uses broad photographic surfaces and open editorial sections rather than boxed UI. The desktop header aligns the logo and three navigation links in one row. Its height is bounded between (114px) and (140px), with a wider-screen override to (132px). At (1050px) and below, side padding becomes (6%) and its minimum height becomes (100px).

The album uses a twelve-column grid within a (1350px) maximum width. Its heading occupies the first three columns; photographs occupy three columns each, with varied vertical offsets and ample empty space. The default gutters and row rhythm are recorded in frontmatter. At (1050px) and below, grid gaps become (18px) horizontally and (40px) vertically. At (700px) and below, it becomes two equal columns, with (24px) horizontal and (34px) vertical gaps; alternate entries sit (38px) lower. The final image rules preserve natural image aspect ratios at every width.

The homepage hero is a full-width photographic composition above (600px), with live HTML copy aligned on its left. At (600px) and below, the copy becomes a separate paper block before a portrait image with a (2:3) container. The full collection remains its own section; the Christmas-only hero is a homepage decision rather than a restriction on other surfaces.

The story uses an (88%) wide, (1350px) maximum-width container. The introduction pairs a serif heading with short occasion copy. A 12-column grid places the photograph in columns 1–9 and the deep-green note in columns 9–12, producing an (8.33%) overlap on background space. At (800px) and below, the intro stacks and the note sits (24px) into the photograph’s lower edge with a (24px) left inset. At (400px) and below, both are reduced to (16px). The caption follows the full composition on narrow screens. Content stays in normal flow; no fixed section height or absolute text positions are used.

At (700px) and below, the header wraps and has no maximum height. JavaScript progressively adds a menu toggle. When opened, its links form a vertical list with targets at least (44px) tall. Without JavaScript, the navigation remains visible. The footer stacks and centers its contents. Product detail pages switch from a two-column image-and-copy layout to one column.

## Elevation & Depth

Most surfaces are flat. Warm tonal changes, photographic lighting, image scale, and the story overlap provide depth. Album photographs use soft drop shadows; the story photograph gains a restrained shadow during its fine-pointer depth feedback. Their slight rotations straighten and lift on hover or keyboard focus; the captions remain visible in every state.

### Shadow Vocabulary

- **Album at rest** (`0 10px 24px #39492e13`): a light photographic lift.
- **Album engaged** (`0 18px 28px #39492e22`): the soft shadow accompanying a (6px) upward translation.

The photo transition lasts (650ms) using the shared ease curve. The primary button darkens over (200ms); its arrow shifts right by (4px) over (400ms). The story photograph uses a bounded 1.2-degree perspective tilt and soft shadow on hover or link focus, only on fine-pointer devices with no reduced-motion preference. Text remains stationary. Reduced-motion preference removes transitions and animations, omits the story transform, and disables smooth scrolling.

**The Quiet Depth Rule.** Reserve interface shadows for the album photographs; let the photographs and tonal surfaces establish the rest of the depth.

## Shapes

Album photographs have softly rounded corners, with the `photo` radius on wide layouts and `photo-narrow` at (700px) and below. The photograph container clips its contents with `overflow: hidden` so the image follows the rounded silhouette. Sections and detail-page image grounds retain square edges. Gentle photograph rotations range from negative two degrees to positive one-and-a-half degrees. These are the material gesture of the album, not a universal transform for UI.

The primary action uses its own softly rounded shape, with the two observed button corner values in frontmatter. Text links and navigation remain unboxed. Fine one-pixel rules separate content on detail pages; the homepage relies on space and background changes instead of repeated borders.

## Components

### Primary action

A compact green invitation with cream text and an inline arrow. It uses the frontmatter shape and padding, a (60px) minimum height on large layouts, and a (22px) text-to-icon gap. Hover deepens the green and nudges the arrow. All links and buttons expose the same warm three-pixel focus outline with a (6px) offset. Compact dimensions vary with the existing breakpoints; the narrow hero action has a (52px) minimum height and (14px 24px) padding.

### Navigation and menu

The desktop links are plain Manrope text with underline hover feedback. The narrow menu is a text-and-SVG button with a (44px) minimum height, not an icon-only control. Its label switches between “Menu” and “Close”; its two-line SVG rotates when open. Selecting a link, clicking outside, pressing Escape, or crossing back to desktop closes it. Escape returns focus to the toggle. The implementation maintains `aria-expanded` and `aria-controls`.

### Album photograph link

Each whole figure is a link to a standalone detail page. The photo is clipped to the responsive rounded shape recorded in frontmatter and sits above a serif caption with the recorded spacing, color, and type. Hover and keyboard focus straighten and raise the photograph and underline the caption. Keep the image's natural proportions and preserve useful image alternative text; rounding clips the corners without imposing a fixed aspect ratio.

### Text link and continuation

The detail-page full-image link is underlined Manrope with a small diagonal arrow. It opens the supplied full image and includes an accessible new-tab announcement. The next-product link uses Alike and a horizontal arrow, separated from the main content by a fine rule. These are navigation actions, without purchase or pricing affordances.

### Integrated story

A two-column introductory row leads into a landscape photograph and an overlapping deep-green note. The note describes the dinosaur design’s five photo spaces and links to its detail page. A caption identifies the scene as a concept and Leo as an example name. On narrow screens, stack the introduction and place the note slightly over the photograph’s lower background edge, then show the caption.

**The Readable Overlap Rule.** Overlap the editorial note with the photograph’s background, keeping every product opening visible and all prose on an opaque surface.

### Ocean photograph and footer

The ocean section uses the supplied Hawaii image with cream text and a dark overlay for contrast. Its overlay runs from left to right on wide screens and from top to bottom on narrow screens. The footer returns to the warmer ivory ground, repeating the original logo and the same three navigation destinations with quiet copyright text.

### Source provenance

| Recorded system | Authoritative source |
| --- | --- |
| Fonts, shared colors, shared focus | `malie-kai/dist/styles.css:1–4` |
| Final paper, photographic ink, and header/footer surfaces | `malie-kai/dist/styles.css:21`, `23–24` |
| Primary action and icon feedback | `malie-kai/dist/styles.css:6`, responsive refinements at `12–14` |
| Album grid, rotations, shadows | `malie-kai/dist/styles.css:7`, responsive grid at `12–13` |
| Album corner radius and clipping | `malie-kai/dist/styles.css:21–22`, narrow override at `30` |
| Natural image proportions and final serif captions | `malie-kai/dist/styles.css:16`, `26`, `35` |
| Collection heading in final cascade | `malie-kai/dist/styles.css:25`, `34`, `40` |
| Story composition and responsive note | `malie-kai/dist/styles.css`, “Our story” block; `malie-kai/tools/build-pages.mjs`, story template |
| Navigation, logo framing, and uncapped narrow header | `malie-kai/dist/styles.css:5`, `13`, `16–17`, `31–33` |
| Ocean, footer, and detail pages | `malie-kai/dist/styles.css:9–10`, `12–14` |
| Reduced motion | `malie-kai/dist/styles.css:15` |
| Shared markup and navigation behavior | `malie-kai/tools/build-pages.mjs`, `malie-kai/dist/app.js` |

The sidecar contains self-contained examples of implemented controls and a real album photograph. Its eight-step tonal ramps are synthesized preview metadata, not additional production color tokens. This documentation does not certify asset review or close a missing review receipt.

## Do's and Don'ts

### Do:

- **Do** retain the supplied logo and let the product photography provide seasonal color.
- **Do** use the final light paper for content and the warmer ivory for the header and footer.
- **Do** keep album captions in Alike, left aligned, and visible before interaction.
- **Do** preserve natural product-photo proportions, responsive rounded corners, and the album's varied offsets.
- **Do** preserve the story photograph/note overlap, complete product silhouette, and readable solid text surface.
- **Do** maintain visible keyboard focus, vertical narrow navigation, and reduced-motion behavior.

### Don't:

- **Don't** replace the restrained palette with a new interface accent for every product theme.
- **Don't** introduce decorative waves or palms around the supplied logo and photography.
- **Don't** turn the album into bordered dashboard cards or hide captions behind hover.
- **Don't** restore the earlier centered sans serif captions or uniform photo crops.
- **Don't** force the narrow navigation into a fixed-height header or place story prose over the photograph.
- **Don't** introduce pricing, checkout, contact, certification, or partner UI unsupported by the product brief.
