# Contributing Guide

Thank you for helping maintain the Sahyogita website. Please follow these conventions so the codebase stays consistent.

## Principles

1. **Keep it build-free.** No npm packages, bundlers or frameworks. Anything added must work by double-clicking `index.html`.
2. **Content belongs in the database, not in code.** If staff might want to change something, it should be editable in the portal.
3. **Empty content must never break the page.** Every renderer hides its section when there is nothing to show.
4. **Security first.** Escape all dynamic text with `SG.utils.esc()`. Never weaken `firestore.rules` to make something work.

## Code style

| Area | Rule |
|---|---|
| Indentation | 2 spaces, LF line endings, UTF-8 (`.editorconfig`) |
| JavaScript | `"use strict"`, `const`/`let` (no `var`), semicolons, double quotes, small pure functions |
| Namespacing | One global, `window.SG`. Each file attaches one sub-namespace, e.g. `SG.home = (() => { … return {render}; })();` |
| Naming | `camelCase` functions and variables, `UPPER_SNAKE` constants, `kebab-case` file names, CSS classes and IDs |
| CSS | Use the design tokens in `base.css` (`var(--color-…)`, `var(--space-…)`). Component classes are BEM-like: `.card`, `.card__body`, `.card--featured` |
| HTML | Semantic elements (`header`, `nav`, `main`, `section`, `article`, `footer`), `alt` text on images, `aria-*` where needed |
| Comments | A JSDoc block on each public function. Explain *why* rather than *what* |

## Script load order

Pages load scripts in this order. Respect it when adding files:

```html
<script src="assets/js/config.js"></script>
<script src="data/sample-data.js"></script>
<script src="assets/js/core/utils.js"></script>
<script src="assets/js/core/data.js"></script>
<script src="assets/js/site/layout.js"></script>
<script src="assets/js/site/home.js"></script>   <!-- page-specific -->
```

Admin pages (`admin/app.html`) load: `config.js` → `sample-data.js` → `core/utils.js` → `core/data.js` → `admin/schemas.js` → `admin/store.js` → `admin/images.js` → `admin/forms.js` → `admin/views.js` → `admin/portal.js`.

## Adding a new home-page section

1. Add the fields to `docs/DATA_MODEL.md`.
2. Add sample content to `data/sample-data.js` in the same shape.
3. Add an empty `<section id="…" data-section>` container to `index.html`.
4. Write a renderer in `assets/js/site/home.js` that returns early (hiding the section) when the data is empty.
5. Add styles to `assets/css/site.css` using existing tokens.
6. Add the fields to the matching schema in `assets/js/admin/schemas.js` (or a new schema to `ORDER`). The portal builds the editor automatically.
7. Record the change in `CHANGELOG.md`.

## Git workflow

- `main` is always deployable, because Netlify publishes it automatically.
- For larger changes, work on a branch (`feature/news-page`, `fix/mobile-menu`) and merge after testing on the Netlify deploy preview.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):
  `feat: add stories section`, `fix: hide empty gallery`, `docs: update data model`.

## Testing before merging

- Open `index.html` locally (sample mode) **and** test the Netlify preview (Firestore mode).
- Check at desktop width (1280 px) and mobile width (390 px), with no horizontal scrolling.
- Check that the browser console shows no errors.
- Delete the content of the section you changed and confirm it hides cleanly.
- Run the relevant cases in `docs/TEST_PLAN.md` (added in Phase 4).
