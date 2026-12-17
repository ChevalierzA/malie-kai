# Malie Kai

English brand showcase built with HTML, CSS and JavaScript. Serve `dist/` at the domain root with extensionless HTML routing and a custom 404 page. No runtime packages or build step are required to serve the site.

## Preview

Run `python tools/preview-site.py` with Python 3.9 or newer. Open [the homepage](http://127.0.0.1:52189/#resin). This local preview handles clean URLs, WebP and AVIF on Windows and serves the custom 404 page for missing paths.

Open [Resin Photo Frames](http://127.0.0.1:52189/resin-frames) or [Wholesale & Retail Partnerships](http://127.0.0.1:52189/wholesale) directly. Both routes appear in the menu. The homepage resin accordion leads into the brand story. The footer groups both emails under Contact us and displays a separate wholesale button except on the wholesale page itself.

For a portable preview run `node tools/build-offline.mjs` after building pages, then open `offline/index.html`. An optional first argument selects a different, new output directory. This copy uses relative file links and embedded fonts.

For the local SplitText before/after review, run `node tools/preview-splittext.mjs`
and open `http://127.0.0.1:52190/`. See `docs/SPLITTEXT.md` for scope and verification.

The latest collection comparison runs with `node tools/preview-accordion.mjs`
at `http://127.0.0.1:52191/`. `docs/COLLECTION.md` records its tuned parameters and checks.

## Editing

- `data/products.json` contains the six multi-photo gallery designs. Its four-opening Christmas tree is distinct from the one-photo resin frame.
- `data/resin.json` is the shared source for the resin page, the wholesale page, image descriptions, status text and email drafts. `tools/resin.mjs` renders the new sections. Keep these separate from the existing gallery.
- Both pages use `frameFeature` in `tools/resin.mjs` for the three views, `frameIntro`, photo format, display type and remaining three specifications. The collection opens with the design view and collapsed details. Wholesale opens with the product photograph and expanded details. Its sample and catalogue links reuse the email drafts from the hero.
- `dist/resin.css` styles the additions. `dist/resin.js` adds thumbnails and a zoomable viewer. Use the arrow keys to change images and Escape to close. While zoomed in, focus the image area to pan with the arrow keys. Without JavaScript, all images and direct links remain available. The homepage menu intercepts only nonempty fragment links.
- `tools/build-pages.mjs` generates ten HTML files including the homepage, six frame pages, resin collection, wholesale page and 404 page. Run `node tools/build-pages.mjs` after content, template or versioned asset changes. Edit the source before regenerating HTML. It also generates canonical URLs, sharing metadata, sitemap.xml and robots.txt for maliekai.net. The 404 page has noindex.
- `dist/wholesale.js` opens a contact form from each of the five inquiry links. The three templates in `data/resin.json` set the subject and suggested message. The original mailto links remain available without scripts or dialog support. Message edits are shared by duplicate links on the current page. The portable file preview disables submission.
- The live form posts name, email, optional company and phone, message, subject and an empty bot trap to [FormSubmit](https://formsubmit.co/documentation). The buyer email in `data/resin.json` is the only destination. The visitor email is the reply address. Changing the destination or domain requires activation and an inbox test before publishing. FormSubmit keeps submissions for 30 days. No API secret belongs in the page or repository.
- Test locally with a mocked endpoint. Verify an accepted submission, rejection, pending activation, invalid JSON and timeouts. The form clears only on explicit acceptance. A positive API response confirms acceptance, not inbox delivery. Check delivery and Reply-To separately with a clearly labeled test. Do not use real customer data in tests.
- After replacing a resin original, check the image dimensions and run `node tools/prepare-resin-images.mjs` with Sharp installed, then rebuild the pages. The originals remain the zoom targets.
- `dist/styles.css` and `dist/app.js` are the authored stylesheet and progressive mobile navigation.
- `dist/motion.js` owns the homepage entrance. `dist/collection.js` handles the original GSAP gallery and the independent resin accordion. The second gallery uses CSS transitions in `dist/resin.css` and never changes the original gallery’s selection or history. Its concept links target the corresponding design on the resin page.
- `node tools/validate.mjs` checks local assets, links, anchors and page metadata. Run `node tools/check-resin.mjs` as well to verify the new navigation, concept labels and draft recipients, subjects and line breaks. See `QA.md` for historical browser verification.
- `source-assets/` preserves the original supplied files. `dist/assets/images/` contains responsive images. Scene prompts and metadata are retained in `asset-work/`.
- Alike and Manrope are self-hosted; their font licenses live in `dist/assets/fonts/`.

## Scope

The original gallery contains six multi-photo designs. Resin Photo Frames has one first release, the Christmas Frame (MK-PF-C26-S-01). Halloween, Thanksgiving and Graduation are concepts only. Years visible on the artwork are illustrative and do not indicate availability or launch dates.

The owner approved the product photography and digital visuals for website use. Keep the actual front-view photo separate from the Christmas design visualization and the digitally styled scene. Preserve the concept labels on screen and in the enlarged view.

Catalogue requests, Christmas sample inquiries and partnership inquiries go to evelynzhang@maliekai.net. The shared footer also lists zhuzhuo@maliekai.net. There is no automatic customer reply, catalogue download, public pricing, online ordering or payment processing. Confirm commercial terms privately.

The donation wording is limited to the owner's stated 1% ocean conservation commitment; it does not name an organization or calculation basis.

`tools/prepare-assets.mjs` is the local asset production utility. It uses Sharp and records image provenance in `asset-work/image-metadata/` outside the deployed website.

On Windows, the Sites packaging helper needs Git Bash on the process PATH and `TAR_OPTIONS=--force-local` so a drive-letter archive path is treated as a local file. These are packaging-process settings, not website dependencies.
