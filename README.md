# Lumen & Forge website, preview build

Same pages, URLs, words, SEO and media as lumenandforge.com, with a new design from the L&F brand kit v7.
**This is a preview. Every page carries `noindex, nofollow`, and the forms do not send anything (demo mode).**

- `docs/` the built site that GitHub Pages serves
- `data/pages/` the live pages as captured, the only source of copy
- `src/` styles and scripts, `tools/` the generator and checks
- `tools/edits.cjs` every wording correction, headline capitals and highlighted words

Build: `cd tools && npm install && node build.cjs /lumenandforge-com`, then `node verify.cjs`. The output goes to `dist/`.
The images and videos are kept in `docs/m` and `docs/v`; copy `docs/{m,v,a,favicon.png}` to `static/` before building from a fresh clone.

## At launch
1. Build with `LIVE=1 node tools/build.cjs ""`. This removes the preview `noindex, nofollow`, restores each page's live robots value and drops the preview path.
2. Connect the forms.
3. Confirm the Adobe Fonts plan for lumenandforge.com, or remove the typekit line: Archivo takes over.
