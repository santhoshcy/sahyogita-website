# Data Model (Cloud Firestore)

All content is stored in Firestore. `data/sample-data.js` mirrors **exactly** this shape, so the site behaves the same in sample mode and Firestore mode.

## Conventions

- Field names: `camelCase`.
- Every collection item has:
  - `published` (boolean): only `true` items are shown publicly and readable by visitors.
  - `order` (number): ascending sort order, controlled by drag-and-drop in the portal.
  - `createdAt`, `updatedAt` (Firestore timestamps), and `updatedBy` (admin UID). Set by the portal.
- Image fields end in `Url` and hold a Cloudinary HTTPS URL.
- Dates without a time use ISO strings `YYYY-MM-DD`.
- Optional fields may be missing or empty. Renderers must handle both.

---

## Public content

### `settings/site` (single document)

| Field | Type | Notes |
|---|---|---|
| `name` | string | "Sahyogita" |
| `tagline` | string | "Building Lives Together" |
| `logoUrl` | string | |
| `footerAbout` | string | 20–40 words |
| `email`, `phone`, `whatsapp` | string | |
| `address` | string | multi-line |
| `mapEmbedUrl` | string | must start with `https://www.google.com/maps/embed` |
| `social` | map | `facebook`, `instagram`, `youtube`, `twitter`, `linkedin` (full URLs) |
| `registration` | array of `{label, value}` | e.g. Trust Reg. No., 80G, 12A |
| `donation` | map | `upiId`, `qrUrl`, `taxNote`, `bank: {accountName, accountNumber, ifsc, bankName, branch}` |

### `pages/home` (single document)

| Field | Type | Notes |
|---|---|---|
| `hero` | map | `eyebrow`, `title`, `subtitle`, `imageUrl` |
| `about` | map | `title`, `intro`, `imageUrl` |
| `mission`, `vision` | string | 15–30 words each |
| `process` | array of `{icon, title, text}` | "How we work" steps (2–6) |
| `transparency` | map | `intro`, `items: [{icon, title, text}]` |
| `cta` | map | `title`, `text` |

### Collections

| Collection | Fields (besides the common ones) |
|---|---|
| `programs` | `title`, `icon` (Material Symbols name), `summary`, `imageUrl?` |
| `impact` | `value` (string, e.g. "1,200+"), `label`, `icon` |
| `projects` | `title`, `location`, `stage` (`ongoing` \| `completed` \| `planned`), `summary`, `body?`, `imageUrl`, `startDate?` |
| `stories` | `title`, `personName` (first name only), `category`, `text`, `imageUrl` |
| `team` | `name`, `role`, `bio`, `photoUrl`, `group` (`leadership` \| `staff` \| `volunteer`) |
| `gallery` | `imageUrl`, `caption`, `takenOn?` |
| `news` | `title`, `type` (`news` \| `event`), `date`, `location?`, `summary`, `body?`, `imageUrl?` |

---

## Private data (admins only; Phases 2–3)

| Collection | Purpose | Key fields |
|---|---|---|
| `admins` | Who may use the portal (document id = Auth UID) | `name`, `email`, `role` (`admin`), `active` |
| `categories` | Finance categories | `name`, `kind` (`income` \| `expense`), `active` |
| `transactions` | Income and expense ledger | `date`, `kind`, `categoryId`, `amount` (integer **paise**), `description`, `reference`, `mode` (cash/bank/UPI), `verified` |
| `employees` | Staff records | `name`, `designation`, `phone`, `email`, `joiningDate`, `status` (`active` \| `inactive`), `notes` |
| `records` | General organisational records | `title`, `type`, `date`, `details`, `tags[]` |
| `activityLog` | Audit trail of portal actions (append-only) | `at`, `by` (UID), `byName`, `action`, `target` |

> Money is stored as integer **paise** (₹1 = 100) to avoid floating-point rounding errors.

---

## Object returned by `SG.data.loadSite()`

```js
{
  source: "firestore" | "sample" | "offline",
  settings: { …settings/site },
  home:     { …pages/home },
  programs: [ … ], impact: [ … ], projects: [ … ], stories: [ … ],
  team: [ … ], gallery: [ … ], news: [ … ]   // published only, sorted
}
```

Lists are sorted by `order` (and `news` by `date`, newest first).
