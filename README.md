# Malie Kai

English brand showcase built with HTML, CSS and JavaScript. Serve `dist/` with any static web host. No runtime packages or build step are required to serve the site.

## Preview

Run `python -m http.server 52188 --directory dist` and open `http://localhost:52188`.

For the local SplitText before/after review, run `node tools/preview-splittext.mjs`
and open `http://127.0.0.1:52190/`. See `docs/SPLITTEXT.md` for scope and verification.

The latest collection comparison runs with `node tools/preview-accordion.mjs`
at `http://127.0.0.1:52191/`. `docs/COLLECTION.md` records its tuned parameters and checks.

## Editing

- `data/products.json` contains the six product names, descriptions and image references.
- `tools/build-pages.mjs` generates the homepage and six product pages. Run `node tools/build-pages.mjs` after content/template changes.
- `dist/styles.css` and `dist/app.js` are the authored stylesheet and progressive mobile navigation.
- `dist/motion.js` owns the homepage entrance; `dist/collection.js` and `dist/collection.css` implement the native GSAP accordion gallery.
- `node tools/validate.mjs` checks local assets, links, anchors and page metadata. See `QA.md` for browser verification and its scope.
- `source-assets/` preserves the original supplied files. `dist/assets/images/` contains responsive images. Scene prompts and metadata are retained in `asset-work/`.
- Alike and Manrope are self-hosted; their font licenses live in `dist/assets/fonts/`.

## Scope

The homepage features Christmas; the collection includes all six themes. Product links open static detail pages. Ordering, pricing and contact details have not been configured. The donation wording is limited to the owner's stated 1% ocean conservation commitment; it does not name an organization or calculation basis.

`tools/prepare-assets.mjs` is the local asset production utility. It uses Sharp and the local Impeccable metadata helper; it is not needed by the deployed website.

On Windows, the Sites packaging helper needs Git Bash on the process PATH and `TAR_OPTIONS=--force-local` so a drive-letter archive path is treated as a local file. These are packaging-process settings, not website dependencies.
