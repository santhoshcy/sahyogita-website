/**
 * Admin portal screens. Each function renders into the given element.
 * Attaches: SG.views
 */
"use strict";

window.SG = window.SG || {};

SG.views = (() => {
  const { esc, has, safeUrl, icon, formatDate } = SG.utils;
  const P = () => SG.portal;

  /** Absolute or site-relative image URL usable from inside /admin/. */
  const adminSrc = (url) => {
    const u = safeUrl(url);
    return u && !/^(https?:|\/)/.test(u) ? `../${u}` : u;
  };

  const siteLink = `<a class="btn-admin btn-admin--ghost" href="../index.html" target="_blank" rel="noopener">${icon("open_in_new")} View website</a>`;

  // ======================================================================
  // Dashboard
  // ======================================================================

  /** Checklist items: what a complete website needs. */
  function buildChecklist(settings, home, counts) {
    const s = settings || {};
    const h = home || {};
    const doc = (label, done, hash) => ({ label, done, hash });
    const items = [
      doc("Organisation name & logo", has(s.name) && has(s.logoUrl), "#/edit/settings"),
      doc("Contact details (phone, email, address)", has(s.phone) && has(s.email) && has(s.address), "#/edit/settings"),
      doc("Registration details", has(s.registration), "#/edit/settings"),
      doc("Banner heading & photo", has(h.hero && h.hero.title) && has(h.hero && h.hero.imageUrl), "#/edit/home"),
      doc("Who We Are introduction", has(h.about && h.about.intro), "#/edit/home"),
      doc("Mission & vision", has(h.mission) && has(h.vision), "#/edit/home"),
    ];
    SG.schemas.ORDER.filter((x) => x.kind === "collection").forEach((schema) => {
      const n = counts[schema.id] || 0;
      items.push({
        label: `${schema.title} (${n} of ${schema.target} published)`,
        done: n >= schema.target,
        hash: `#/list/${schema.id}`,
      });
    });
    return items;
  }

  async function dashboard(view) {
    P().setTitle("Dashboard");
    const collections = SG.schemas.ORDER.filter((s) => s.kind === "collection");
    const [settings, home, ...lists] = await Promise.all([
      SG.store.getDoc("settings/site"),
      SG.store.getDoc("pages/home"),
      ...collections.map((c) => SG.store.list(c.collection)),
    ]);
    const counts = {};
    const drafts = {};
    collections.forEach((c, i) => {
      counts[c.id] = lists[i].filter((x) => x.published === true).length;
      drafts[c.id] = lists[i].filter((x) => x.published !== true).length;
    });

    const checklist = buildChecklist(settings, home, counts);
    const done = checklist.filter((c) => c.done).length;
    const pct = Math.round((done / checklist.length) * 100);
    const admin = SG.store.admin();

    const starter = !settings
      ? `<div class="panel panel--highlight">
          ${icon("rocket_launch")}
          <div>
            <h2>Welcome! Let's set up the website</h2>
            <p>The database is empty. Click below to add the Sahyogita name, logo and some ready-made text (How We Work steps, transparency points), plus example programmes and impact numbers saved as <strong>drafts</strong>, which are not shown publicly until you publish them.</p>
            <button class="btn-admin" id="seed-btn">${icon("auto_fix_high")} Add starter content</button>
          </div>
        </div>`
      : "";

    const tiles = collections
      .map(
        (c) => `
        <a class="stat-tile" href="#/list/${c.id}">
          ${icon(c.icon, "stat-tile__icon")}
          <span class="stat-tile__value">${counts[c.id]}</span>
          <span class="stat-tile__label">${esc(c.title)}</span>
          ${drafts[c.id] ? `<span class="stat-tile__sub">${drafts[c.id]} draft${drafts[c.id] > 1 ? "s" : ""}</span>` : ""}
        </a>`
      )
      .join("");

    view.innerHTML = `
      <p class="welcome">Hello, <strong>${esc(admin.name || admin.email)}</strong>. Here is how the website is coming along.</p>
      ${starter}
      <div class="dash-grid">
        <section class="panel">
          <div class="panel__head">
            <h2>Website setup checklist</h2>
            <span class="pct">${pct}%</span>
          </div>
          <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          <ul class="checklist">
            ${checklist
              .map(
                (c) => `<li class="${c.done ? "is-done" : ""}"><a href="${c.hash}">${icon(c.done ? "check_circle" : "radio_button_unchecked")}<span>${esc(c.label)}</span>${c.done ? "" : icon("chevron_right", "checklist__go")}</a></li>`
              )
              .join("")}
          </ul>
        </section>
        <section class="panel">
          <div class="panel__head"><h2>Quick actions</h2></div>
          <div class="quick">
            <a class="quick__btn" href="#/list/news/new">${icon("campaign")}<span>Add news or event</span></a>
            <a class="quick__btn" href="#/list/gallery">${icon("add_photo_alternate")}<span>Upload photos</span></a>
            <a class="quick__btn" href="#/list/projects/new">${icon("assignment_add")}<span>Add project</span></a>
            <a class="quick__btn" href="#/list/team/new">${icon("person_add")}<span>Add team member</span></a>
            <a class="quick__btn" href="#/edit/home">${icon("edit_note")}<span>Edit home page text</span></a>
            <a class="quick__btn" href="../index.html" target="_blank" rel="noopener">${icon("open_in_new")}<span>View website</span></a>
          </div>
          <div class="panel__head panel__head--spaced"><h2>Recent activity</h2></div>
          <ul class="activity" id="activity"><li class="muted">Loading…</li></ul>
        </section>
      </div>
      <h2 class="h-section">Published content</h2>
      <div class="stat-tiles">${tiles}</div>`;

    const seedBtn = document.getElementById("seed-btn");
    if (seedBtn) seedBtn.addEventListener("click", () => seedStarter(seedBtn));

    SG.store
      .recentActivity(8)
      .then((items) => {
        document.getElementById("activity").innerHTML = items.length
          ? items
              .map((a) => {
                const when = a.at && a.at.toDate ? a.at.toDate().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
                return `<li><span class="activity__what"><strong>${esc(a.byName || "Someone")}</strong> ${esc(a.action.toLowerCase())} ${esc(a.target)}</span><span class="activity__when">${esc(when)}</span></li>`;
              })
              .join("")
          : `<li class="muted">No changes yet.</li>`;
      })
      .catch(() => {
        document.getElementById("activity").innerHTML = `<li class="muted">Activity could not be loaded.</li>`;
      });
  }

  /** One-time starter content for an empty database. */
  async function seedStarter(btn) {
    btn.disabled = true;
    btn.textContent = "Adding…";
    try {
      const sample = window.SG_SAMPLE_DATA;
      const s = sample.settings;
      await SG.store.saveDoc("settings/site", { name: s.name, tagline: s.tagline, logoUrl: s.logoUrl, social: {}, registration: [], donation: { bank: {} } }, "Organisation details");
      const h = sample.home;
      await SG.store.saveDoc("pages/home", {
        hero: { eyebrow: h.hero.eyebrow, title: h.hero.title, subtitle: "", imageUrl: "" },
        about: { title: "Who We Are", intro: "", imageUrl: "" },
        mission: "",
        vision: "",
        process: h.process,
        transparency: h.transparency,
        cta: h.cta,
      }, "Home page text");
      for (const p of sample.programs) {
        await SG.store.add("programs", { icon: p.icon, title: p.title, summary: "", order: p.order, published: false }, "Programme");
      }
      for (const i of sample.impact) {
        await SG.store.add("impact", { icon: i.icon, value: "", label: i.label, order: i.order, published: false }, "Impact number");
      }
      P().toast("Starter content added. Fill in the details and publish when ready.");
      P().go("#/dashboard");
    } catch (err) {
      P().toast(SG.store.friendlyError(err), "error");
      btn.disabled = false;
      btn.textContent = "Add starter content";
    }
  }

  // ======================================================================
  // Single-document editor (Organisation details, Home page text)
  // ======================================================================

  async function docEditor(view, schema) {
    P().setTitle(schema.title);
    const data = (await SG.store.getDoc(schema.path)) || {};

    view.innerHTML = `
      <div class="editor-head">
        <p class="editor-desc">${esc(schema.description)}</p>
        ${siteLink}
      </div>
      <form class="editor" id="editor" novalidate></form>
      <div class="save-bar">
        <span class="save-bar__status" id="save-status">${data.updatedAt && data.updatedAt.toDate ? `Last saved ${esc(data.updatedAt.toDate().toLocaleString("en-IN"))}` : "Not saved yet"}</span>
        <button type="button" class="btn-admin" id="save-btn">${icon("save")} Save changes</button>
      </div>`;

    const form = SG.forms.create(document.getElementById("editor"), schema.fields, data, {
      folder: `sahyogita/${schema.id}`,
      onChange: () => (document.getElementById("save-status").textContent = "Unsaved changes"),
    });
    P().setGuard(() => form.isDirty());

    const saveBtn = document.getElementById("save-btn");
    saveBtn.addEventListener("click", async () => {
      if (form.isBusy()) return P().toast("Please wait for the photo upload to finish.", "info");
      const errors = form.validate();
      if (errors.length) return P().toast(`Please fix ${errors.length} field${errors.length > 1 ? "s" : ""} marked in red.`, "error");
      saveBtn.disabled = true;
      try {
        await SG.store.saveDoc(schema.path, form.getValue(), schema.title);
        form.markSaved();
        document.getElementById("save-status").textContent = `Saved at ${new Date().toLocaleTimeString("en-IN")}`;
        P().toast("Saved. The website is updated.");
      } catch (err) {
        P().toast(SG.store.friendlyError(err), "error");
      } finally {
        saveBtn.disabled = false;
      }
    });
  }

  // ======================================================================
  // Collection list (Programmes, Projects, Team, Gallery, News, …)
  // ======================================================================

  async function collectionList(view, schema) {
    P().setTitle(schema.title);
    let items = await SG.store.list(schema.collection);
    if (schema.sortByDate) items = items.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const published = items.filter((i) => i.published === true).length;

    const bulk = schema.bulkUpload && SG.images.isConfigured()
      ? `<button type="button" class="btn-admin btn-admin--secondary" id="bulk-btn">${icon("upload")} Upload several photos</button>
         <input type="file" id="bulk-input" accept="image/*" multiple hidden>`
      : "";

    const rows = items
      .map((item, idx) => {
        const title = schema.itemTitle(item) || `Untitled ${schema.singular}`;
        const meta = schema.itemMeta ? schema.itemMeta(item) : "";
        const img = schema.itemImage ? adminSrc(schema.itemImage(item)) : "";
        const thumb = schema.itemImage
          ? `<div class="item__thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : icon("image")}</div>`
          : `<div class="item__thumb item__thumb--icon">${icon(item.icon || schema.icon)}</div>`;
        const order = schema.sortByDate
          ? ""
          : `<button class="icon-btn" data-act="up" data-id="${item.id}" ${idx === 0 ? "disabled" : ""} title="Move up">${icon("arrow_upward")}</button>
             <button class="icon-btn" data-act="down" data-id="${item.id}" ${idx === items.length - 1 ? "disabled" : ""} title="Move down">${icon("arrow_downward")}</button>`;
        return `
          <li class="item ${item.published ? "" : "is-draft"}">
            ${thumb}
            <a class="item__main" href="#/list/${schema.id}/${item.id}">
              <span class="item__title">${esc(title)}</span>
              ${meta ? `<span class="item__meta">${esc(meta)}</span>` : ""}
            </a>
            <span class="status ${item.published ? "status--live" : "status--draft"}">${item.published ? "Published" : "Draft"}</span>
            <span class="item__tools">
              ${order}
              <button class="icon-btn" data-act="toggle" data-id="${item.id}" title="${item.published ? "Unpublish (hide from website)" : "Publish (show on website)"}">${icon(item.published ? "visibility_off" : "visibility")}</button>
              <a class="icon-btn" href="#/list/${schema.id}/${item.id}" title="Edit">${icon("edit")}</a>
              <button class="icon-btn icon-btn--danger" data-act="delete" data-id="${item.id}" title="Delete">${icon("delete")}</button>
            </span>
          </li>`;
      })
      .join("");

    view.innerHTML = `
      <div class="editor-head">
        <p class="editor-desc">${esc(schema.description)}</p>
        ${siteLink}
      </div>
      <div class="list-toolbar">
        <span class="muted">${items.length} total · ${published} published</span>
        <span class="list-toolbar__actions">
          ${bulk}
          <a class="btn-admin" href="#/list/${schema.id}/new">${icon("add")} Add ${esc(schema.singular)}</a>
        </span>
      </div>
      <p class="bulk-status" id="bulk-status" hidden></p>
      ${items.length
        ? `<ul class="items" id="items">${rows}</ul>`
        : `<div class="empty">${icon(schema.icon)}<h2>No ${esc(schema.title.toLowerCase())} yet</h2><p>This section stays hidden on the website until something is published.</p><a class="btn-admin" href="#/list/${schema.id}/new">${icon("add")} Add the first ${esc(schema.singular)}</a></div>`}`;

    const list = document.getElementById("items");
    if (list) {
      list.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const item = items.find((i) => i.id === btn.dataset.id);
        const title = schema.itemTitle(item) || schema.singular;
        btn.disabled = true;
        try {
          if (btn.dataset.act === "toggle") {
            await SG.store.patch(schema.collection, item.id, { published: !item.published });
            await SG.store.log(item.published ? "Unpublished" : "Published", `${schema.singular}: ${title}`);
            P().toast(item.published ? "Hidden from the website." : "Published on the website.");
          } else if (btn.dataset.act === "delete") {
            if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) {
              btn.disabled = false;
              return;
            }
            await SG.store.remove(schema.collection, item.id, `${schema.singular}: ${title}`);
            P().toast("Deleted.");
          } else {
            const ids = items.map((i) => i.id);
            const from = ids.indexOf(item.id);
            const to = btn.dataset.act === "up" ? from - 1 : from + 1;
            [ids[from], ids[to]] = [ids[to], ids[from]];
            await SG.store.reorder(schema.collection, ids);
          }
          P().go(`#/list/${schema.id}`);
        } catch (err) {
          btn.disabled = false;
          P().toast(SG.store.friendlyError(err), "error");
        }
      });
    }

    const bulkBtn = document.getElementById("bulk-btn");
    if (bulkBtn) {
      const input = document.getElementById("bulk-input");
      bulkBtn.addEventListener("click", () => input.click());
      input.addEventListener("change", () => bulkUpload(schema, [...input.files], items.length));
    }
  }

  /** Upload many photos at once; each becomes a published gallery item. */
  async function bulkUpload(schema, files, startOrder) {
    if (!files.length) return;
    const status = document.getElementById("bulk-status");
    const { field, image } = schema.bulkUpload;
    status.hidden = false;
    let ok = 0;
    const failed = [];
    for (let i = 0; i < files.length; i++) {
      status.textContent = `Uploading photo ${i + 1} of ${files.length}…`;
      try {
        const { url } = await SG.images.processAndUpload(files[i], image, { folder: `sahyogita/${schema.id}` });
        await SG.store.add(schema.collection, { [field]: url, caption: "", order: startOrder + i + 1, published: true }, schema.singular);
        ok += 1;
      } catch (err) {
        failed.push(`${files[i].name}: ${err.message}`);
      }
    }
    P().toast(`${ok} photo${ok === 1 ? "" : "s"} uploaded and published.${failed.length ? ` ${failed.length} failed.` : ""}`, failed.length ? "error" : "success");
    if (failed.length) console.warn(failed);
    P().go(`#/list/${schema.id}`);
  }

  // ======================================================================
  // Single item editor
  // ======================================================================

  async function itemEditor(view, schema, id) {
    let item = { published: false };
    if (id) {
      const all = await SG.store.list(schema.collection);
      item = all.find((i) => i.id === id);
      if (!item) {
        view.innerHTML = `<div class="empty"><h2>Not found</h2><p>This ${esc(schema.singular)} may have been deleted.</p><a class="btn-admin" href="#/list/${schema.id}">Back to ${esc(schema.title)}</a></div>`;
        return;
      }
    }
    const isNew = !id;
    P().setTitle(isNew ? `Add ${schema.singular}` : `Edit ${schema.singular}`);

    view.innerHTML = `
      <a class="back-link" href="#/list/${schema.id}">${icon("arrow_back")} All ${esc(schema.title.toLowerCase())}</a>
      <form class="editor editor--narrow" id="editor" novalidate></form>
      <div class="save-bar">
        <span class="save-bar__status">${isNew ? "New – not saved yet" : item.published ? `${icon("public")} Published on the website` : `${icon("edit_note")} Draft – not shown on the website`}</span>
        <span class="save-bar__actions">
          <button type="button" class="btn-admin btn-admin--secondary" id="save-draft">${icon("save")} Save as draft</button>
          <button type="button" class="btn-admin" id="save-publish">${icon("public")} ${item.published ? "Save" : "Save & publish"}</button>
        </span>
      </div>`;

    const form = SG.forms.create(document.getElementById("editor"), schema.fields, item, { folder: `sahyogita/${schema.id}` });
    P().setGuard(() => form.isDirty());

    async function save(publish) {
      if (form.isBusy()) return P().toast("Please wait for the photo upload to finish.", "info");
      const errors = form.validate();
      if (errors.length) return P().toast(`Please fix ${errors.length} field${errors.length > 1 ? "s" : ""} marked in red.`, "error");
      const value = { ...form.getValue(), published: publish };
      document.querySelectorAll(".save-bar button").forEach((b) => (b.disabled = true));
      try {
        if (isNew) {
          const existing = await SG.store.list(schema.collection);
          value.order = existing.length + 1;
          await SG.store.add(schema.collection, value, schema.singular);
        } else {
          await SG.store.update(schema.collection, id, value, schema.singular);
        }
        form.markSaved();
        P().toast(publish ? "Saved and published on the website." : "Saved as draft.");
        P().go(`#/list/${schema.id}`);
      } catch (err) {
        P().toast(SG.store.friendlyError(err), "error");
        document.querySelectorAll(".save-bar button").forEach((b) => (b.disabled = false));
      }
    }

    document.getElementById("save-draft").addEventListener("click", () => save(false));
    document.getElementById("save-publish").addEventListener("click", () => save(true));
  }

  // ======================================================================
  // My account
  // ======================================================================

  function account(view) {
    P().setTitle("My Account");
    const admin = SG.store.admin();
    view.innerHTML = `
      <div class="panel editor--narrow">
        <h2>Profile</h2>
        <dl class="kv"><dt>Name</dt><dd>${esc(admin.name || "–")}</dd><dt>Email</dt><dd>${esc(admin.email)}</dd><dt>Role</dt><dd>${esc(admin.role || "admin")}</dd></dl>
      </div>
      <form class="panel editor--narrow" id="pw-form" novalidate>
        <h2>Change password</h2>
        <div class="field"><label class="field__label" for="pw-current">Current password</label><input class="input" type="password" id="pw-current" autocomplete="current-password" required></div>
        <div class="field"><label class="field__label" for="pw-new">New password</label><input class="input" type="password" id="pw-new" autocomplete="new-password" minlength="8" required><p class="field__hint">At least 8 characters. Use a mix of letters and numbers.</p></div>
        <div class="field"><label class="field__label" for="pw-confirm">Confirm new password</label><input class="input" type="password" id="pw-confirm" autocomplete="new-password" required></div>
        <button class="btn-admin" type="submit">${icon("lock_reset")} Update password</button>
      </form>`;

    document.getElementById("pw-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const cur = document.getElementById("pw-current").value;
      const next = document.getElementById("pw-new").value;
      const confirm = document.getElementById("pw-confirm").value;
      if (next.length < 8) return P().toast("The new password must have at least 8 characters.", "error");
      if (next !== confirm) return P().toast("The new passwords do not match.", "error");
      const btn = e.target.querySelector("button");
      btn.disabled = true;
      try {
        await SG.store.changePassword(cur, next);
        e.target.reset();
        P().toast("Password updated.");
      } catch (err) {
        P().toast(SG.store.friendlyError(err), "error");
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ======================================================================
  // Modules planned for Phase 3
  // ======================================================================

  function comingSoon(view, module) {
    P().setTitle(module.label);
    view.innerHTML = `
      <div class="empty">
        ${icon(module.icon)}
        <h2>${esc(module.label)} – coming in the next phase</h2>
        <p>This module is planned and will be added after the website content tools are tested.</p>
        <a class="btn-admin" href="#/dashboard">Back to dashboard</a>
      </div>`;
  }

  return { dashboard, docEditor, collectionList, itemEditor, account, comingSoon, formatDate };
})();
