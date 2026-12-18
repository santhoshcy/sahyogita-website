/**
 * Content schemas for the admin portal.
 *
 * Every editable section is described here declaratively. The form engine (forms.js)
 * turns these definitions into editors, so adding a field never needs new UI code.
 * Keep in sync with docs/DATA_MODEL.md.
 *
 * Field properties:
 *   key        property name in Firestore
 *   type       text | textarea | email | tel | url | date | select | icon | image | toggle | group | list
 *   label      shown above the field
 *   hint       guidance shown below the field
 *   words      [min, max] recommended word count (live counter, warns but never blocks)
 *   required   blocks saving when empty
 *   image      { width, height, label } target size; uploads are resized to fit
 *   options    for select: [{ value, label }]
 *   fields     for group/list: nested field definitions
 *   itemLabel  for list: noun for one row ("step")
 *   max        for list: maximum rows
 *
 * Attaches: SG.schemas
 */
"use strict";

window.SG = window.SG || {};

SG.schemas = (() => {
  const IMG = {
    banner: { width: 1600, height: 1280, label: "Landscape photo, at least 1600 px wide" },
    landscape: { width: 1200, height: 750, label: "Landscape photo (16:10), at least 1200 px wide" },
    about: { width: 1200, height: 960, label: "Landscape photo, at least 1200 px wide" },
    square: { width: 600, height: 600, label: "Square photo, face in the centre, at least 600 × 600 px" },
    gallery: { width: 1600, height: 1600, label: "Any photo, at least 1200 px on the longest side" },
    logo: { width: 800, height: 400, label: "PNG with transparent background works best" },
    qr: { width: 600, height: 600, label: "Clear screenshot of the UPI QR code" },
  };

  // ---------- Single documents ----------

  const settings = {
    id: "settings",
    kind: "doc",
    path: "settings/site",
    title: "Organisation Details",
    icon: "apartment",
    description: "Name, logo, contact details, social links, registration and donation details. Shown in the header, footer, contact and donation sections.",
    fields: [
      {
        type: "group", key: "", label: "Identity", fields: [
          { key: "name", type: "text", label: "Organisation name", required: true },
          { key: "tagline", type: "text", label: "Tagline", hint: "Short motto shown under the name.", words: [2, 8] },
          { key: "logoUrl", type: "image", label: "Logo", image: IMG.logo, keepPng: true },
          { key: "footerAbout", type: "textarea", label: "Short description (footer)", words: [20, 40], hint: "One or two sentences describing the organisation." },
        ],
      },
      {
        type: "group", key: "", label: "Contact", fields: [
          { key: "phone", type: "tel", label: "Phone", placeholder: "+91 98765 43210" },
          { key: "whatsapp", type: "tel", label: "WhatsApp number", placeholder: "+91 98765 43210", hint: "Leave empty to hide." },
          { key: "email", type: "email", label: "Email", placeholder: "contact@sahyogita.in" },
          { key: "address", type: "textarea", label: "Address", rows: 3 },
          {
            key: "mapEmbedUrl", type: "url", label: "Google Maps embed link",
            hint: "Google Maps → search the address → Share → Embed a map → copy only the link inside src=\"…\". It starts with https://www.google.com/maps/embed",
            pattern: "^https://www\\.google\\.com/maps/embed", patternMessage: "Must start with https://www.google.com/maps/embed",
          },
        ],
      },
      {
        type: "group", key: "social", label: "Social media links", hint: "Paste full links. Leave empty to hide.", fields: [
          { key: "facebook", type: "url", label: "Facebook" },
          { key: "instagram", type: "url", label: "Instagram" },
          { key: "youtube", type: "url", label: "YouTube" },
          { key: "twitter", type: "url", label: "X (Twitter)" },
          { key: "linkedin", type: "url", label: "LinkedIn" },
        ],
      },
      {
        key: "registration", type: "list", label: "Registration details", itemLabel: "detail", max: 6,
        hint: "e.g. Trust Reg. No., 12A, 80G, FCRA, NITI Aayog Darpan ID.",
        fields: [
          { key: "label", type: "text", label: "Label", placeholder: "Trust Reg. No.", required: true },
          { key: "value", type: "text", label: "Value", required: true },
        ],
      },
      {
        type: "group", key: "donation", label: "Donation details", hint: "The donation box appears on the website only after a UPI ID, QR code or bank details are added.", fields: [
          { key: "upiId", type: "text", label: "UPI ID", placeholder: "sahyogita@sbi" },
          { key: "qrUrl", type: "image", label: "UPI QR code", image: IMG.qr, keepPng: true },
          { key: "taxNote", type: "textarea", label: "Tax exemption note", words: [0, 30], hint: "e.g. Donations are eligible for tax exemption under Section 80G." },
          {
            type: "group", key: "bank", label: "Bank account", fields: [
              { key: "accountName", type: "text", label: "Account name" },
              { key: "accountNumber", type: "text", label: "Account number" },
              { key: "ifsc", type: "text", label: "IFSC" },
              { key: "bankName", type: "text", label: "Bank" },
              { key: "branch", type: "text", label: "Branch" },
            ],
          },
        ],
      },
    ],
  };

  const home = {
    id: "home",
    kind: "doc",
    path: "pages/home",
    title: "Home Page Text",
    icon: "home",
    description: "Banner, introduction, mission & vision, How We Work steps, transparency and the Get Involved message.",
    fields: [
      {
        type: "group", key: "hero", label: "Top banner", fields: [
          { key: "eyebrow", type: "text", label: "Small line above the heading", words: [3, 10] },
          { key: "title", type: "text", label: "Main heading", words: [4, 8], required: true, hint: "Short and inspiring, e.g. \"Together, we build better lives\"." },
          { key: "subtitle", type: "textarea", label: "Short introduction", words: [15, 30], rows: 3 },
          { key: "imageUrl", type: "image", label: "Banner photo", image: IMG.banner, hint: "Bright photo of your work with people in action. The logo is shown until a photo is added." },
        ],
      },
      {
        type: "group", key: "about", label: "Who We Are", fields: [
          { key: "title", type: "text", label: "Heading", placeholder: "Who We Are" },
          { key: "intro", type: "textarea", label: "Introduction", words: [60, 120], rows: 7, hint: "When and why the organisation started, who it serves, what it has achieved. Leave a blank line between paragraphs." },
          { key: "imageUrl", type: "image", label: "Photo", image: IMG.about },
        ],
      },
      { key: "mission", type: "textarea", label: "Our Mission", words: [15, 30], rows: 3, hint: "What you do every day." },
      { key: "vision", type: "textarea", label: "Our Vision", words: [15, 30], rows: 3, hint: "The future you are working towards." },
      {
        key: "process", type: "list", label: "How We Work (steps)", itemLabel: "step", max: 6,
        hint: "3–5 steps work best.",
        fields: [
          { key: "icon", type: "icon", label: "Icon" },
          { key: "title", type: "text", label: "Step title", words: [1, 4], required: true },
          { key: "text", type: "textarea", label: "Description", words: [8, 20], rows: 2 },
        ],
      },
      {
        type: "group", key: "transparency", label: "Transparency & Trust", fields: [
          { key: "intro", type: "textarea", label: "Introduction", words: [15, 40], rows: 3 },
          {
            key: "items", type: "list", label: "Points", itemLabel: "point", max: 4,
            fields: [
              { key: "icon", type: "icon", label: "Icon" },
              { key: "title", type: "text", label: "Title", words: [1, 4], required: true },
              { key: "text", type: "textarea", label: "Description", words: [5, 20], rows: 2 },
            ],
          },
        ],
      },
      {
        type: "group", key: "cta", label: "Get Involved banner", fields: [
          { key: "title", type: "text", label: "Heading", words: [3, 8] },
          { key: "text", type: "textarea", label: "Message", words: [10, 30], rows: 2 },
        ],
      },
    ],
  };

  // ---------- Collections (lists of items) ----------

  const programs = {
    id: "programs",
    kind: "collection",
    collection: "programs",
    title: "Programmes",
    singular: "programme",
    icon: "volunteer_activism",
    description: "Your main areas of work, shown as cards with an icon. 3–6 programmes look best.",
    target: 3,
    itemTitle: (i) => i.title,
    itemMeta: (i) => i.summary,
    fields: [
      { key: "icon", type: "icon", label: "Icon" },
      { key: "title", type: "text", label: "Programme name", words: [1, 4], required: true, placeholder: "Education Support" },
      { key: "summary", type: "textarea", label: "Description", words: [20, 40], rows: 3, hint: "What the programme does and who benefits." },
    ],
  };

  const impact = {
    id: "impact",
    kind: "collection",
    collection: "impact",
    title: "Impact Numbers",
    singular: "number",
    icon: "trending_up",
    description: "Key numbers shown below the banner. 4 numbers look best.",
    target: 3,
    itemTitle: (i) => `${i.value || ""} ${i.label || ""}`.trim(),
    fields: [
      { key: "icon", type: "icon", label: "Icon" },
      { key: "value", type: "text", label: "Number", required: true, placeholder: "1,200+", hint: "Keep it short: 500+, 25, 10 yrs." },
      { key: "label", type: "text", label: "Label", words: [1, 4], required: true, placeholder: "Children supported" },
    ],
  };

  const projects = {
    id: "projects",
    kind: "collection",
    collection: "projects",
    title: "Projects",
    singular: "project",
    icon: "assignment",
    description: "Specific projects with location and status. The first 3 appear on the home page.",
    target: 1,
    itemTitle: (i) => i.title,
    itemMeta: (i) => [i.location, { ongoing: "Ongoing", completed: "Completed", planned: "Planned" }[i.stage]].filter(Boolean).join(" · "),
    itemImage: (i) => i.imageUrl,
    fields: [
      { key: "title", type: "text", label: "Project title", words: [2, 8], required: true },
      { key: "location", type: "text", label: "Location", placeholder: "Village / town, district" },
      {
        key: "stage", type: "select", label: "Status", options: [
          { value: "ongoing", label: "Ongoing" },
          { value: "completed", label: "Completed" },
          { value: "planned", label: "Planned" },
        ],
      },
      { key: "startDate", type: "date", label: "Start date" },
      { key: "summary", type: "textarea", label: "Summary", words: [30, 60], rows: 4, required: true, hint: "The problem, what is being done, and who benefits." },
      { key: "imageUrl", type: "image", label: "Photo", image: IMG.landscape },
    ],
  };

  const stories = {
    id: "stories",
    kind: "collection",
    collection: "stories",
    title: "Stories of Change",
    singular: "story",
    icon: "auto_stories",
    description: "Short real stories of people you have helped. Use first names only, and get their consent first.",
    target: 1,
    itemTitle: (i) => i.title,
    itemMeta: (i) => [i.personName, i.category].filter(Boolean).join(" · "),
    itemImage: (i) => i.imageUrl,
    fields: [
      { key: "title", type: "text", label: "Headline", words: [3, 10], required: true },
      { key: "personName", type: "text", label: "First name", hint: "First name only. For children, consider a changed name." },
      { key: "category", type: "text", label: "Category", placeholder: "Education" },
      { key: "text", type: "textarea", label: "Story", words: [60, 120], rows: 6, required: true },
      { key: "imageUrl", type: "image", label: "Photo", image: IMG.landscape, hint: "Avoid close-up faces of children." },
    ],
  };

  const team = {
    id: "team",
    kind: "collection",
    collection: "team",
    title: "Team",
    singular: "team member",
    icon: "groups",
    description: "Founders, trustees and staff. Members in the Leadership group appear on the home page (first 4).",
    target: 2,
    itemTitle: (i) => i.name,
    itemMeta: (i) => [i.role, { leadership: "Leadership", staff: "Staff", volunteer: "Volunteer" }[i.group]].filter(Boolean).join(" · "),
    itemImage: (i) => i.photoUrl,
    fields: [
      { key: "name", type: "text", label: "Full name", required: true },
      { key: "role", type: "text", label: "Role / designation", placeholder: "Founder & Director" },
      {
        key: "group", type: "select", label: "Group", options: [
          { value: "leadership", label: "Leadership (shown on home page)" },
          { value: "staff", label: "Staff" },
          { value: "volunteer", label: "Volunteer" },
        ],
      },
      { key: "bio", type: "textarea", label: "Short bio", words: [20, 40], rows: 3 },
      { key: "photoUrl", type: "image", label: "Photo", image: IMG.square, hint: "Plain background, face centred. Initials are shown until a photo is added." },
    ],
  };

  const gallery = {
    id: "gallery",
    kind: "collection",
    collection: "gallery",
    title: "Photo Gallery",
    singular: "photo",
    icon: "photo_library",
    description: "Photos of your work. You can upload several at once. The first 8 appear on the home page.",
    target: 6,
    bulkUpload: { field: "imageUrl", image: IMG.gallery },
    itemTitle: (i) => i.caption || "Untitled photo",
    itemMeta: (i) => (i.takenOn ? SG.utils.formatDate(i.takenOn) : ""),
    itemImage: (i) => i.imageUrl,
    fields: [
      { key: "imageUrl", type: "image", label: "Photo", image: IMG.gallery, required: true },
      { key: "caption", type: "text", label: "Caption", words: [0, 10] },
      { key: "takenOn", type: "date", label: "Date taken" },
    ],
  };

  const news = {
    id: "news",
    kind: "collection",
    collection: "news",
    title: "News & Events",
    singular: "post",
    icon: "campaign",
    description: "Updates and upcoming events. Newest first; the latest 3 appear on the home page.",
    target: 1,
    sortByDate: true,
    itemTitle: (i) => i.title,
    itemMeta: (i) => [i.type === "event" ? "Event" : "News", SG.utils.formatDate(i.date), i.location].filter(Boolean).join(" · "),
    itemImage: (i) => i.imageUrl,
    fields: [
      {
        key: "type", type: "select", label: "Type", options: [
          { value: "news", label: "News / update" },
          { value: "event", label: "Event" },
        ],
      },
      { key: "title", type: "text", label: "Title", words: [3, 10], required: true },
      { key: "date", type: "date", label: "Date", required: true, hint: "For events, the event date." },
      { key: "location", type: "text", label: "Location", hint: "Mainly for events." },
      { key: "summary", type: "textarea", label: "Summary", words: [30, 60], rows: 3, required: true },
      { key: "body", type: "textarea", label: "Full text (optional)", words: [0, 500], rows: 8, hint: "Will be shown on the news detail page." },
      { key: "imageUrl", type: "image", label: "Cover photo", image: IMG.landscape },
    ],
  };

  /** Sidebar order. */
  const ORDER = [settings, home, impact, programs, projects, stories, team, gallery, news];
  const byId = Object.fromEntries(ORDER.map((s) => [s.id, s]));

  /** Icons offered in the icon picker (Google Material Symbols names). */
  const ICONS = [
    "school", "menu_book", "child_care", "family_restroom", "woman", "elderly", "accessible", "medical_services",
    "health_and_safety", "vaccines", "psychology", "restaurant", "water_drop", "home", "agriculture", "eco",
    "park", "recycling", "work", "payments", "savings", "handshake", "volunteer_activism", "favorite",
    "groups", "diversity_3", "public", "location_on", "travel_explore", "event_note", "monitoring", "trending_up",
    "verified", "account_balance", "description", "assignment", "lightbulb", "emoji_events", "computer", "sports_soccer",
  ];

  return { ORDER, byId, ICONS, IMG };
})();
