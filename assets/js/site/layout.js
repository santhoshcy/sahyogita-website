/**
 * Shared page chrome: header with navigation, and footer.
 * Used by every public page so menus stay identical everywhere.
 * Attaches: SG.layout
 */
"use strict";

window.SG = window.SG || {};

SG.layout = (() => {
  const { esc, has, safeUrl, icon, $ } = SG.utils;

  /**
   * Site menu. `target` is a home-page section id; links are hidden automatically
   * when that section has no content (see SG.utils.setSectionVisible).
   */
  const MENU = [
    { label: "Home", target: "hero" },
    {
      label: "About Us",
      children: [
        { label: "Our Organisation", target: "about" },
        { label: "Our Leadership", target: "team" },
        { label: "Transparency", target: "transparency" },
      ],
    },
    { label: "Our Work", target: "programs" },
    { label: "Projects", target: "projects" },
    { label: "Impact", target: "impact" },
    {
      label: "Community",
      children: [
        { label: "Stories", target: "stories" },
        { label: "Gallery", target: "gallery" },
        { label: "News & Events", target: "news" },
      ],
    },
    { label: "Contact", target: "contact" },
  ];

  const SOCIAL_LABELS = {
    facebook: "Facebook",
    instagram: "Instagram",
    youtube: "YouTube",
    twitter: "X (Twitter)",
    linkedin: "LinkedIn",
  };

  /** True on the home page, where links are in-page anchors. */
  const onHome = () => Boolean(document.getElementById("hero"));
  const hrefFor = (target) => (onHome() ? `#${target}` : `index.html#${target}`);

  function renderMenuItem(item) {
    if (item.children) {
      const links = item.children
        .map((c) => `<li><a href="${hrefFor(c.target)}" data-nav-target="${c.target}">${esc(c.label)}</a></li>`)
        .join("");
      return `
        <li class="nav__item nav__item--has-menu">
          <button class="nav__link nav__toggle-sub" type="button" aria-expanded="false">
            ${esc(item.label)} ${icon("expand_more", "nav__caret")}
          </button>
          <ul class="nav__submenu">${links}</ul>
        </li>`;
    }
    return `<li class="nav__item"><a class="nav__link" href="${hrefFor(item.target)}" data-nav-target="${item.target}">${esc(item.label)}</a></li>`;
  }

  /**
   * Render the site header.
   * @param {object} settings settings/site document
   */
  function renderHeader(settings) {
    const name = settings.name || "Sahyogita";
    const logo = safeUrl(settings.logoUrl);
    const brand = logo
      ? `<img class="brand__logo" src="${esc(logo)}" alt="${esc(name)} – ${esc(settings.tagline || "")}">`
      : `<span class="brand__name">${esc(name)}</span>`;

    $("site-header").innerHTML = `
      <div class="rainbow-bar" aria-hidden="true"></div>
      <div class="container header__inner">
        <a class="brand" href="${onHome() ? "#hero" : "index.html"}">${brand}</a>
        <button class="menu-btn" id="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">
          ${icon("menu")}
        </button>
        <nav class="nav" id="site-nav" aria-label="Main">
          <ul class="nav__list">${MENU.map(renderMenuItem).join("")}</ul>
          <div class="nav__actions">
            <a class="btn btn--text" href="admin/">${icon("lock")} Portal Login</a>
            <a class="btn btn--primary btn--sm" href="${hrefFor("support")}" data-nav-target="support">Support Us</a>
          </div>
        </nav>
      </div>`;
    bindHeader();
  }

  /** Mobile menu, dropdowns and the sticky-header shadow. */
  function bindHeader() {
    const header = $("site-header");
    const nav = $("site-nav");
    const menuBtn = $("menu-btn");

    const closeAll = () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      header.querySelectorAll(".nav__item--has-menu").forEach((li) => {
        li.classList.remove("is-open");
        li.querySelector("button").setAttribute("aria-expanded", "false");
      });
    };

    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    header.querySelectorAll(".nav__toggle-sub").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const li = btn.closest("li");
        const willOpen = !li.classList.contains("is-open");
        header.querySelectorAll(".nav__item--has-menu").forEach((other) => other.classList.remove("is-open"));
        li.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeAll();
    });
    document.addEventListener("click", (e) => {
      if (!header.contains(e.target)) closeAll();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /**
   * Render the site footer.
   * @param {object} settings settings/site document
   */
  function renderFooter(settings) {
    const name = settings.name || "Sahyogita";
    const social = settings.social || {};
    const socialLinks = Object.keys(SOCIAL_LABELS)
      .filter((k) => has(safeUrl(social[k])))
      .map((k) => `<a href="${esc(safeUrl(social[k]))}" target="_blank" rel="noopener">${SOCIAL_LABELS[k]}</a>`)
      .join("");

    const quick = ["about", "programs", "projects", "news", "contact"]
      .map((t) => {
        const label = { about: "About Us", programs: "Our Work", projects: "Projects", news: "News & Events", contact: "Contact" }[t];
        return `<li><a href="${hrefFor(t)}" data-nav-target="${t}">${label}</a></li>`;
      })
      .join("");

    const contact = [
      has(settings.address) && `<li>${icon("location_on")}<span>${SG.utils.escMultiline(settings.address)}</span></li>`,
      has(settings.phone) && `<li>${icon("call")}<a href="tel:${esc(settings.phone.replace(/\s/g, ""))}">${esc(settings.phone)}</a></li>`,
      has(settings.email) && `<li>${icon("mail")}<a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></li>`,
    ]
      .filter(Boolean)
      .join("");

    $("site-footer").innerHTML = `
      <div class="rainbow-bar" aria-hidden="true"></div>
      <div class="container footer__grid">
        <div class="footer__about">
          <p class="footer__name">${esc(name)}</p>
          <p class="footer__tagline">${esc(settings.tagline || "")}</p>
          ${has(settings.footerAbout) ? `<p>${esc(settings.footerAbout)}</p>` : ""}
          ${socialLinks ? `<div class="footer__social">${socialLinks}</div>` : ""}
        </div>
        <div>
          <p class="footer__heading">Quick links</p>
          <ul class="footer__links">${quick}</ul>
        </div>
        ${contact ? `<div><p class="footer__heading">Contact</p><ul class="footer__contact">${contact}</ul></div>` : ""}
      </div>
      <div class="container footer__bottom">
        <span>© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</span>
        <span class="footer__legal">
          <a href="privacy.html">Privacy Policy</a>
          <a href="terms.html">Terms</a>
          <a href="admin/">Portal Login</a>
        </span>
      </div>`;
  }

  return { renderHeader, renderFooter };
})();
