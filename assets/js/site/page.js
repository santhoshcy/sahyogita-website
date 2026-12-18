/**
 * Generic inner page: renders shared header and footer only.
 * Used by simple content pages (privacy, terms) until they get their own renderers.
 * Attaches: SG.page
 */
"use strict";

window.SG = window.SG || {};

SG.page = (() => {
  async function init() {
    const site = await SG.data.loadSite();
    SG.layout.renderHeader(site.settings);
    SG.layout.renderFooter(site.settings);
    document.body.classList.remove("is-loading");
  }
  document.addEventListener("DOMContentLoaded", init);
  return { init };
})();
