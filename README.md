# Sahyogita — Website & Admin Portal

Public website and private admin portal for **Sahyogita** (*Building Lives Together*), a non-profit organisation.

- **Public website:** information about the organisation, programmes, projects, impact, stories, team, gallery, news and contact.
- **Admin portal** (`/admin`, Phase 2): authorised staff manage all website content, plus finance, employee and organisational records.

The project is designed to run at **zero hosting cost** and with **no build tools**. Any text editor and a browser are enough to work on it.

---

## Tech stack

| Layer | Technology |
|---|---|
| Markup / styling | HTML5, CSS3 (custom properties, no framework) |
| Scripting | Vanilla JavaScript (ES2017+, classic scripts, no bundler) |
| Database | Google Firebase **Cloud Firestore** (Spark / free plan) |
| Authentication | Firebase Authentication (email + password) |
| Image hosting | Cloudinary (free plan, unsigned uploads) |
| Hosting / CI | Netlify (auto-deploys from GitHub `main`) |
| Icons / fonts | Google Material Symbols, Google Fonts (Baloo 2, Inter) |

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for how these fit together.

---

## Project structure

```
sahyogita/
├── index.html                 Public home page
├── admin/                     Admin portal (Phase 2)
├── assets/
│   ├── css/
│   │   ├── base.css           Design tokens, reset, typography, utilities
│   │   └── site.css           Public-site components and sections
│   ├── img/                   Static images (logo)
│   └── js/
│       ├── config.js          Firebase / Cloudinary keys and site constants
│       ├── core/
│       │   ├── utils.js       Shared helpers (escaping, formatting, DOM)
│       │   └── data.js        Data layer: Firestore, or bundled sample data
│       └── site/
│           ├── layout.js      Header, navigation, footer
│           └── home.js        Home page section renderers
├── data/
│   └── sample-data.js         Placeholder content used until Firebase is configured
├── firebase/
│   └── firestore.rules        Database security rules (paste into Firebase console)
├── docs/                      Developer documentation
├── netlify.toml               Hosting configuration
└── CHANGELOG.md
```

---

## Running locally

No installation is needed.

1. Download or clone the repository.
2. Double-click `index.html`. The site opens with the sample content from `data/sample-data.js`.

The public pages work when opened as a local file. The **admin portal requires a real web address**, because Firebase Authentication does not run on `file://` pages. Test it on the Netlify URL, or serve the folder locally with any static server, e.g. `python -m http.server 8000`.

---

## Configuration

All environment-specific values live in **`assets/js/config.js`**:

- `firebase`: the web-app config object from *Firebase console → Project settings → Your apps*.
- `cloudinary`: cloud name and unsigned upload preset.

While `firebase.apiKey` is empty, the site runs in **sample mode** and shows the placeholder content. Firebase web config values are not secrets. Access is protected by the security rules in `firebase/firestore.rules`.

---

## Deployment

1. Push to the `main` branch on GitHub (the web upload works too).
2. Netlify deploys automatically. There is no build step (`netlify.toml`).
3. After changing `firebase/firestore.rules`, paste the new rules into *Firebase console → Firestore → Rules → Publish*.

Step-by-step first-time setup is in [`docs/SETUP.md`](docs/SETUP.md) (added in Phase 2).

---

## Documentation

| Document | Purpose |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the system works, data flow, design decisions |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | Firestore collections and fields |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Coding standards, naming, commit messages, adding a section |
| [`CHANGELOG.md`](CHANGELOG.md) | Version history |

---

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Project skeleton, docs, public home page, data layer | ✅ In review |
| 2 | Admin portal: login, dashboard, content manager, photo uploads | ⏳ Planned |
| 3 | Finance, employees, records, reports | ⏳ Planned |
| 4 | Inner pages, test plan execution, go-live on custom domain | ⏳ Planned |
