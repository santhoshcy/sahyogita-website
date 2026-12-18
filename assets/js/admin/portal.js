/**
 * Admin portal shell: access check, sidebar, hash routing, toasts and the
 * unsaved-changes guard. Individual screens live in views.js.
 *
 * Routes:
 *   #/dashboard
 *   #/edit/<docSchemaId>            settings, home
 *   #/list/<collectionSchemaId>      programs, projects, …
 *   #/list/<id>/new  |  #/list/<id>/<docId>
 *   #/account
 *   #/soon/<module>                  modules planned for Phase 3
 *
 * Attaches: SG.portal
 */
"use strict";

window.SG = window.SG || {};

SG.portal = (() => {
  const { esc, icon, $ } = SG.utils;

  const SOON = [
    { id: "finance", label: "Finance", icon: "account_balance_wallet" },
    { id: "employees", label: "Employees", icon: "badge" },
    { id: "records", label: "Records", icon: "folder_open" },
    { id: "reports", label: "Reports", icon: "summarize" },
    { id: "admins", label: "Portal Users", icon: "manage_accounts" },
  ];

  let guard = null; // function returning true when the current screen has unsaved changes
  let currentHash = "";

  // ---------- Small UI helpers ----------

  /**
   * Show a short message at the bottom of the screen.
   * @param {string} message
   * @param {"success"|"error"|"info"} [type]
   */
  function toast(message, type = "success") {
    const box = $("toasts");
    const el = document.createElement("div");
    el.className = `toast toast--${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML = `${icon(type === "error" ? "error" : type === "info" ? "info" : "check_circle")}<span>${esc(message)}</span>`;
    box.appendChild(el);
    setTimeout(() => el.classList.add("is-leaving"), type === "error" ? 6000 : 3500);
    setTimeout(() => el.remove(), type === "error" ? 6400 : 3900);
  }

  /** Register a function that reports unsaved changes for the current screen. */
  function setGuard(fn) {
    guard = fn;
  }

  function setTitle(title) {
    $("page-title").textContent = title;
    document.title = `${title} | Sahyogita Admin`;
  }

  // ---------- Sidebar ----------

  function renderSidebar() {
    const website = SG.schemas.ORDER.map((s) => {
      const href = s.kind === "doc" ? `#/edit/${s.id}` : `#/list/${s.id}`;
      return `<li><a href="${href}" data-route="${href}">${icon(s.icon)}<span>${esc(s.title)}</span></a></li>`;
    }).join("");
    const soon = SOON.map(
      (m) => `<li><a href="#/soon/${m.id}" data-route="#/soon/${m.id}">${icon(m.icon)}<span>${esc(m.label)}</span><em class="pill">Soon</em></a></li>`
    ).join("");
    const admin = SG.store.admin();

    $("sidebar-nav").innerHTML = `
      <ul>
        <li><a href="#/dashboard" data-route="#/dashboard">${icon("dashboard")}<span>Dashboard</span></a></li>
      </ul>
      <p class="sidebar__label">Website content</p>
      <ul>${website}</ul>
      <p class="sidebar__label">Organisation</p>
      <ul>${soon}</ul>
      <p class="sidebar__label">Account</p>
      <ul>
        <li><a href="#/account" data-route="#/account">${icon("person")}<span>My Account</span></a></li>
        <li><button type="button" id="sign-out">${icon("logout")}<span>Sign out</span></button></li>
      </ul>`;
    $("user-name").textContent = admin.name || admin.email;
    $("sign-out").addEventListener("click", async () => {
      if (guard && guard() && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
      await SG.store.signOut();
      location.replace("index.html");
    });
  }

  function highlightNav(hash) {
    document.querySelectorAll("#sidebar-nav [data-route]").forEach((a) => {
      const route = a.dataset.route;
      a.classList.toggle("is-active", hash === route || hash.startsWith(`${route}/`));
    });
  }

  // ---------- Router ----------

  async function route() {
    const hash = location.hash || "#/dashboard";
    if (hash === currentHash) return;

    if (guard && guard() && !window.confirm("You have unsaved changes. Leave this page without saving?")) {
      history.replaceState(null, "", currentHash); // stay where we are
      return;
    }
    guard = null;
    currentHash = hash;
    document.body.classList.remove("sidebar-open");
    highlightNav(hash);

    const [, section, id, sub] = hash.split("/");
    const view = $("view");
    view.innerHTML = `<div class="loading">${icon("progress_activity", "spin")} Loading…</div>`;
    window.scrollTo(0, 0);

    try {
      if (section === "edit" && SG.schemas.byId[id] && SG.schemas.byId[id].kind === "doc") {
        await SG.views.docEditor(view, SG.schemas.byId[id]);
      } else if (section === "list" && SG.schemas.byId[id] && SG.schemas.byId[id].kind === "collection") {
        if (sub) await SG.views.itemEditor(view, SG.schemas.byId[id], sub === "new" ? null : sub);
        else await SG.views.collectionList(view, SG.schemas.byId[id]);
      } else if (section === "account") {
        SG.views.account(view);
      } else if (section === "soon") {
        SG.views.comingSoon(view, SOON.find((m) => m.id === id) || SOON[0]);
      } else {
        await SG.views.dashboard(view);
      }
    } catch (err) {
      console.error(err);
      view.innerHTML = `<div class="panel panel--error">${icon("error")}<div><h2>Could not load this page</h2><p>${esc(SG.store.friendlyError(err))}</p><button class="btn-admin" onclick="location.reload()">Try again</button></div></div>`;
    }
  }

  /** Navigate programmatically (used after saving). */
  function go(hash) {
    guard = null;
    // Force a re-render even when we are already on this route
    // (e.g. after saving, or when the address bar has no hash yet).
    currentHash = "";
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  // ---------- Start-up ----------

  function showGate(message) {
    $("app").hidden = true;
    $("gate").hidden = false;
    $("gate-message").innerHTML = message;
  }

  async function start() {
    if (!SG.data.isConfigured()) {
      showGate("The portal is not connected to a database yet.<br>Follow <strong>docs/SETUP.md</strong> to add the Firebase settings to <code>assets/js/config.js</code>.");
      return;
    }
    let user;
    try {
      user = await SG.store.waitForUser();
    } catch (err) {
      showGate(esc(SG.store.friendlyError(err)));
      return;
    }
    if (!user) {
      location.replace("index.html");
      return;
    }
    const admin = await SG.store.loadAdmin(user).catch(() => null);
    if (!admin) {
      await SG.store.signOut();
      location.replace("index.html?denied=1");
      return;
    }

    renderSidebar();
    $("gate").hidden = true;
    $("app").hidden = false;
    $("menu-toggle").addEventListener("click", () => document.body.classList.toggle("sidebar-open"));
    $("sidebar-backdrop").addEventListener("click", () => document.body.classList.remove("sidebar-open"));
    window.addEventListener("hashchange", route);
    window.addEventListener("beforeunload", (e) => {
      if (guard && guard()) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    route();
  }

  document.addEventListener("DOMContentLoaded", start);

  return { toast, setGuard, setTitle, go };
})();
