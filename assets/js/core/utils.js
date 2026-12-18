/**
 * Shared helpers used by the public site and the admin portal.
 * Attaches: SG.utils
 */
"use strict";

window.SG = window.SG || {};

SG.utils = (() => {
  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  /**
   * Escape a value for safe insertion into HTML.
   * Every piece of database text must pass through this before it reaches innerHTML.
   * @param {*} value
   * @returns {string}
   */
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
  }

  /**
   * Escape text and turn line breaks into <br>, for multi-line fields.
   * @param {*} value
   * @returns {string}
   */
  function escMultiline(value) {
    return esc(value).replace(/\r?\n/g, "<br>");
  }

  /**
   * Escape text and turn blank-line-separated blocks into <p> paragraphs.
   * @param {*} value
   * @returns {string}
   */
  function paragraphs(value) {
    return String(value ?? "")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${escMultiline(p)}</p>`)
      .join("");
  }

  /**
   * True when a value has visible content (not null/undefined/blank string/empty array).
   * @param {*} value
   * @returns {boolean}
   */
  function has(value) {
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && String(value).trim() !== "";
  }

  /**
   * Allow only http(s) and mailto/tel URLs. Blocks javascript: and data: links.
   * @param {string} url
   * @returns {string} the URL, or "" if unsafe
   */
  function safeUrl(url) {
    const value = String(url ?? "").trim();
    if (!value) return "";
    const scheme = value.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!scheme) return value; // relative path, e.g. "assets/img/logo.png" or "#about"
    return /^(https?|mailto|tel)$/i.test(scheme[1]) ? value : "";
  }

  /**
   * Format an ISO date (YYYY-MM-DD) for Indian readers, e.g. "18 Dec 2026".
   * @param {string} iso
   * @returns {string}
   */
  function formatDate(iso) {
    if (!has(iso)) return "";
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return esc(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  /**
   * Format paise as Indian rupees, e.g. 1845000_00 → "₹18,45,000".
   * @param {number} paise
   * @returns {string}
   */
  function formatRupees(paise) {
    const rupees = (Number(paise) || 0) / 100;
    return rupees.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  }

  /**
   * First letters of up to two words, for avatar placeholders.
   * @param {string} name
   * @returns {string}
   */
  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join("")
      .toUpperCase();
  }

  /**
   * Sort a copy of a list by its `order` field (missing values last).
   * @template T
   * @param {T[]} list
   * @returns {T[]}
   */
  function byOrder(list) {
    return [...(list || [])].sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
  }

  /** Shorthand for document.getElementById. */
  const $ = (id) => document.getElementById(id);

  /**
   * Show or hide a section and any navigation links pointing at it.
   * @param {string} id section element id
   * @param {boolean} visible
   */
  function setSectionVisible(id, visible) {
    const section = $(id);
    if (section) section.hidden = !visible;
    document.querySelectorAll(`[data-nav-target="${id}"]`).forEach((link) => {
      const item = link.closest("li") || link;
      item.hidden = !visible;
    });
  }

  /**
   * Material Symbols icon markup. Icon names come from the database, so they are
   * restricted to the characters Material Symbols uses.
   * @param {string} name e.g. "school"
   * @param {string} [extraClass]
   * @returns {string}
   */
  function icon(name, extraClass = "") {
    const safe = String(name || "").toLowerCase().replace(/[^a-z0-9_]/g, "") || "favorite";
    return `<span class="material-symbols-rounded ${esc(extraClass)}" aria-hidden="true">${safe}</span>`;
  }

  /**
   * Image tag, or a neutral placeholder box when no URL is set.
   * @param {string} url
   * @param {string} alt
   * @param {string} [className]
   * @returns {string}
   */
  function image(url, alt, className = "") {
    const src = safeUrl(url);
    if (src) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" class="${esc(className)}">`;
    return `<div class="placeholder ${esc(className)}" role="img" aria-label="Photo coming soon">${icon("photo_camera")}<span>Photo coming soon</span></div>`;
  }

  return { esc, escMultiline, paragraphs, has, safeUrl, formatDate, formatRupees, initials, byOrder, $, setSectionVisible, icon, image };
})();
