# Lumen & Forge website, preview build

Same pages, URLs, words, SEO and media as lumenandforge.com, with a new design from the L&F brand kit v7.
**This is a preview. Every page carries `noindex, nofollow`, and the forms do not send anything (demo mode).**

- `docs/` the built site that GitHub Pages serves
- `data/pages/` the live pages as captured, the only source of copy
- `src/` styles and scripts, `tools/` the generator and checks
- `tools/edits.cjs` every wording correction, headline capitals and highlighted words

Build: `cd tools && npm install && node build.cjs /lumenandforge-com`, then `node verify.cjs`. The output goes to `dist/`.
The Services section on Home walks through real photos with measured depth: `tools/pages.cjs` (photo per service), `src/js/home.js` (the walk), `src/js/deep.js` (drawing), `static/a/services` (photos and depth pictures, made by `tools/depth.py`). `node tools/services.cjs` tests it, `WK=1` in Safari's engine. Without WebGL 2 or on slow graphics it shows the same photos without depth.
"Our dome venues" and "Geodesic domes" on the Dome Projection page have their own arrangement, two wide titles with the photos between them: `venues` in `tools/pages.cjs`, tested by `node tools/venues.cjs`.

Text sections choose their arrangement from the length of their text, so no large area stays empty: `duo` (beside a photo or film) and `words` (text only) in `tools/build.cjs`, tested on every page by `node tools/compact.cjs`.

The Blog page is made by `blog` in `tools/pages.cjs` with `src/js/blog.js`, tested by `node tools/blog.cjs`. When the featured articles change, run `node tools/large.cjs` once: it makes the large copies of their photos.
The images and videos are kept in `docs/m` and `docs/v`; copy `docs/{m,v,a,favicon.png}` to `static/` before building from a fresh clone.

## At launch
1. Build with `LIVE=1 node tools/build.cjs ""`. This removes the preview `noindex, nofollow`, restores each page's live robots value and drops the preview path.
2. Connect the forms.
3. Fonts: the site uses Archivo (free, packed in `static/a/f`). No Adobe Fonts plan is needed.
