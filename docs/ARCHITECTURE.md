# Architecture

## Goals and constraints

1. **Zero running cost.** Only the domain name is paid.
2. **No build tooling.** Development needs only a text editor and a browser. No Node.js, npm or bundler.
3. **Non-technical editors.** NGO staff update all content through the admin portal, never through code.
4. **Maintainable by any web developer.** Plain HTML/CSS/JS, documented and consistently structured.

## Overview

```
 Visitor's browser                         Admin's browser
 ┌──────────────────────┐                  ┌──────────────────────────┐
 │ index.html + JS       │                  │ /admin (Phase 2)          │
 │ reads published       │                  │ login → manage content,   │
 │ content               │                  │ finance, employees        │
 └─────────┬────────────┘                  └───────┬───────────┬──────┘
           │ static files                          │ read/write │ image upload
           ▼                                       ▼            ▼
   ┌──────────────┐                     ┌──────────────────┐  ┌────────────┐
   │   Netlify    │◀── deploys from ──  │ Firebase          │  │ Cloudinary │
   │ (hosting)    │    GitHub main      │ Auth + Firestore  │  │ (images)   │
   └──────────────┘                     └──────────────────┘  └────────────┘
```

- **Netlify** serves only static files. Content changes made in the portal do **not** trigger a redeploy. The pages read live data from Firestore, so edits appear immediately and the free deploy quota is not used up.
- **Firestore** holds all content and records. Security rules decide what is public (published website content) and what is private (finance, employees, records, drafts).
- **Cloudinary** stores images. The portal resizes images in the browser before upload and saves only the returned URL in Firestore.

## Data flow (public site)

1. The page loads `config.js`, then `core/utils.js`, then `core/data.js`.
2. `SG.data.loadSite()` decides the source:
   - **Firestore mode:** `config.firebase.apiKey` is set, so it reads the `settings` and `pages` documents and the published items of each content collection.
   - **Sample mode:** no config, so it returns `window.SG_SAMPLE_DATA` from `data/sample-data.js`. This keeps local double-click previews working.
   - **Offline:** configured but Firestore is unreachable. Only the name and logo are returned, so content sections hide instead of showing placeholder text to real visitors.
3. `site/layout.js` renders the header, navigation and footer. `site/home.js` renders each section.
4. Every section renderer **hides its section when it has no content**, so a half-filled site never looks broken.

Both sources return the **same object shape** (see `DATA_MODEL.md`). Renderers never know where the data came from.

## Key decisions

| Decision | Reason |
|---|---|
| Classic `<script>` tags, not ES modules | ES modules are blocked on `file://`. Classic scripts let anyone preview by double-clicking `index.html`. |
| Firebase **compat** SDK from the gstatic CDN | Works with classic scripts and needs no bundler. |
| A single global namespace `window.SG` | Avoids polluting globals while staying build-free. Each file adds one sub-namespace (`SG.utils`, `SG.data`, `SG.layout`, …). |
| Firestore over SQL | Free tier, no server, per-document security rules, real-time capable. |
| Cloudinary for images | Firebase Cloud Storage now requires the paid Blaze plan. |
| No CSS framework | Small footprint, full control, nothing to upgrade. Design tokens live in `base.css`. |
| Escape all dynamic text (`SG.utils.esc`) | Content comes from a database. Never insert unescaped HTML. |

## Security model (summary)

- Public visitors can **read only** `settings`, `pages`, and documents with `status == "published"` in content collections.
- Admins are Firebase Auth users whose UID exists in the `admins` collection. Only they can write content or read private collections.
- There is no public sign-up. Admin accounts are created by an existing admin or in the Firebase console.
- Rules live in `firebase/firestore.rules` and are versioned with the code.

## Free-tier limits to watch

| Service | Limit (approx.) | Typical NGO usage |
|---|---|---|
| Firestore (Spark) | 50k reads, 20k writes per day, 1 GiB stored | Well below |
| Cloudinary (free) | Monthly credit allowance for storage and bandwidth | Fine with resized images |
| Netlify (free) | Monthly credits per production deploy and bandwidth | Deploys only on code changes |

If limits are reached, Firebase Blaze (pay-as-you-go) keeps the same free allowance and bills only the excess.
