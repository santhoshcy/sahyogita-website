/**
 * Data layer. The only code that knows where content comes from.
 *
 * - FIRESTORE MODE: SG.config.firebase.apiKey is set. Reads published content from Firestore.
 * - SAMPLE MODE:    no config. Returns window.SG_SAMPLE_DATA (placeholder content).
 * - OFFLINE:        configured but Firestore unreachable. Returns only the site identity
 *                   (name, logo) so sections hide instead of showing placeholder text to the public.
 *
 * Both modes return the same shape (see docs/DATA_MODEL.md).
 * Attaches: SG.data
 */
"use strict";

window.SG = window.SG || {};

SG.data = (() => {
  const CONTENT_COLLECTIONS = ["programs", "impact", "projects", "stories", "team", "gallery", "news"];
  let firebaseReady = null; // Promise, created once

  /** @returns {boolean} true when a Firebase project is configured */
  function isConfigured() {
    return Boolean(SG.config && SG.config.firebase && SG.config.firebase.apiKey);
  }

  /**
   * Load a classic script once.
   * @param {string} src
   * @returns {Promise<void>}
   */
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  /**
   * Load the Firebase compat SDK from the CDN and initialise the app (once).
   * @param {string[]} [products] extra SDK products, e.g. ["auth"]
   * @returns {Promise<object>} the global `firebase` namespace
   */
  function initFirebase(products = []) {
    if (!firebaseReady) {
      const v = SG.config.firebaseSdkVersion;
      const base = `https://www.gstatic.com/firebasejs/${v}`;
      firebaseReady = loadScript(`${base}/firebase-app-compat.js`)
        .then(() => loadScript(`${base}/firebase-firestore-compat.js`))
        .then(() => {
          if (!window.firebase.apps.length) window.firebase.initializeApp(SG.config.firebase);
          return window.firebase;
        });
    }
    return firebaseReady.then((fb) =>
      Promise.all(products.map((p) => loadScript(`https://www.gstatic.com/firebasejs/${SG.config.firebaseSdkVersion}/firebase-${p}-compat.js`))).then(() => fb)
    );
  }

  /** Reject after `ms` milliseconds. Used so a slow network falls back to sample data. */
  function timeout(ms) {
    return new Promise((_, reject) => setTimeout(() => reject(new Error("Data request timed out")), ms));
  }

  /** Sort helpers matching DATA_MODEL.md. */
  function sortList(name, list) {
    if (name === "news") return [...list].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    return SG.utils.byOrder(list);
  }

  /**
   * Keep only published items and sort them, so both modes behave the same.
   * @param {object} raw
   * @param {"firestore"|"sample"|"offline"} source
   */
  function normalise(raw, source) {
    const site = {
      source,
      settings: raw.settings || {},
      home: raw.home || {},
    };
    CONTENT_COLLECTIONS.forEach((name) => {
      const list = Array.isArray(raw[name]) ? raw[name] : [];
      site[name] = sortList(name, list.filter((item) => item && item.published !== false));
    });
    return site;
  }

  /** Read everything the public site needs from Firestore. */
  async function fetchFromFirestore() {
    const fb = await initFirebase();
    const db = fb.firestore();
    const [settingsSnap, homeSnap, ...lists] = await Promise.all([
      db.doc("settings/site").get(),
      db.doc("pages/home").get(),
      // Visitors may only read published documents, so the query must filter on it (see firestore.rules).
      ...CONTENT_COLLECTIONS.map((name) => db.collection(name).where("published", "==", true).get()),
    ]);
    const raw = {
      settings: settingsSnap.exists ? settingsSnap.data() : {},
      home: homeSnap.exists ? homeSnap.data() : {},
    };
    CONTENT_COLLECTIONS.forEach((name, i) => {
      raw[name] = lists[i].docs.map((d) => ({ id: d.id, ...d.data() }));
    });
    return raw;
  }

  /**
   * Load all public content for the site.
   * Never throws, so the page always renders.
   * @returns {Promise<object>} see "Object returned by SG.data.loadSite()" in DATA_MODEL.md
   */
  async function loadSite() {
    const sample = window.SG_SAMPLE_DATA || {};
    if (!isConfigured()) return normalise(sample, "sample");
    try {
      const raw = await Promise.race([fetchFromFirestore(), timeout(SG.config.dataTimeoutMs)]);
      return normalise(raw, "firestore");
    } catch (err) {
      console.warn("[SG.data] Firestore unavailable:", err.message);
      const s = sample.settings || {};
      return normalise({ settings: { name: s.name, tagline: s.tagline, logoUrl: s.logoUrl } }, "offline");
    }
  }

  return { isConfigured, initFirebase, loadSite, CONTENT_COLLECTIONS };
})();
