# Sahyogita — Website & Admin Portal

Public website and private admin portal for **Sahyogita** (*Building Lives Together*), a non-profit organisation.

- **Public website:** information about the organisation, programmes, projects, impact, stories, team, gallery, news and contact.
- **Admin portal** (`/admin`): authorised staff manage all website content. Finance, employee and organisational records follow in Phase 3.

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
├── admin/
│   ├── index.html             Portal login
│   └── app.html               Portal (dashboard and editors)
├── assets/
│   ├── css/
│   │   ├── base.css           Design tokens, reset, typography, utilities
│   │   ├── site.css           Public-site components and sections
│   │   └── admin.css          Admin portal
│   ├── img/                   Static images (logo)
│   └── js/
│       ├── config.js          Firebase / Cloudinary keys and site constants
│       ├── core/
│       │   ├── utils.js       Shared helpers (escaping, formatting, DOM)
│       │   └── data.js        Data layer: Firestore, or bundled sample data
│       ├── site/
│       │   ├── layout.js      Header, navigation, footer
│       │   ├── home.js        Home page section renderers
│       │   └── page.js        Simple inner pages (privacy, terms)
│       └── admin/
│           ├── schemas.js     Declarative definition of every editable section
│           ├── forms.js       Form engine: renders schemas, validation, word counters
│           ├── images.js      In-browser resize + Cloudinary upload
│           ├── store.js       Firebase Auth/Firestore access + activity log
│           ├── views.js       Portal screens (dashboard, editors, lists, account)
│           ├── portal.js      Portal shell: access check, sidebar, routing, toasts
│           └── login.js       Login page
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

## Admin portal: how editing works

Editable sections are defined **declaratively** in `assets/js/admin/schemas.js`: fields, labels, guidance text, recommended word counts and photo sizes. The form engine (`forms.js`) builds every editor from these definitions. To add a field, add it to the schema (and to `docs/DATA_MODEL.md`). No new UI code is needed.

- Lists of items (programmes, projects, team, gallery, news…) support **draft / published**, reordering, and deletion.
- Photos are resized in the browser before upload (e.g. banners to 1600 px, team photos to 600 px), so phone photos upload quickly.
- Every change is recorded in an append-only **activity log** shown on the dashboard.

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

Step-by-step first-time setup (Firebase, Cloudinary, Netlify, first admin) is in [`docs/SETUP.md`](docs/SETUP.md).

---

## Documentation

| Document | Purpose |
|---|---|
| [`docs/SETUP.md`](docs/SETUP.md) | First-time setup, adding admins, troubleshooting |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the system works, data flow, design decisions |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | Firestore collections and fields |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Coding standards, naming, commit messages, adding a section |
| [`CHANGELOG.md`](CHANGELOG.md) | Version history |

---

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Project skeleton, docs, public home page, data layer | ✅ Done |
| 2 | Admin portal: login, dashboard, content manager, photo uploads | ✅ In testing |
| 3 | Finance, employees, records, reports | ⏳ Planned |
| 4 | Inner pages, test plan execution, go-live on custom domain | ⏳ Planned |
