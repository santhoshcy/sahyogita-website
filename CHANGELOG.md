# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [0.2.0] - 2026-12-18
### Added
- Admin portal (`/admin`): email/password login, forgot password, access limited to active admins.
- Dashboard with website setup checklist, quick actions, published-content counts and recent activity.
- Schema-driven editors for Organisation Details, Home Page Text, Impact Numbers, Programmes, Projects, Stories, Team, Photo Gallery, News & Events.
- Draft/publish, reordering and deletion for list items; bulk photo upload for the gallery.
- In-browser photo resizing and Cloudinary upload, with a warning for low-resolution photos.
- Word counters and guidance on every text field; validation for required fields, emails, links and map URLs.
- Unsaved-changes warning, activity log, change-password screen, one-click starter content.
- `docs/SETUP.md` first-time setup guide.

## [0.1.0] - 2026-12-18
### Added
- Project structure, developer documentation (README, ARCHITECTURE, DATA_MODEL, CONTRIBUTING).
- Public home page with 16 content-driven sections in Sahyogita brand colours.
- Data layer (`SG.data`) that reads Firestore when configured and otherwise falls back to bundled sample content.
- Draft Firestore security rules.
