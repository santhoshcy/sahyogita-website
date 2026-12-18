/**
 * Home page: renders each section from the site data.
 * Every renderer hides its section when there is nothing to show.
 * Attaches: SG.home
 */
"use strict";

window.SG = window.SG || {};

SG.home = (() => {
  const { esc, escMultiline, paragraphs, has, safeUrl, formatDate, initials, icon, image, setSectionVisible, $ } = SG.utils;
  const limits = SG.config.homeLimits;

  const STAGE_LABELS = { ongoing: "Ongoing", completed: "Completed", planned: "Planned" };

  /** Put HTML into a container and show/hide its section in one step. */
  function fill(sectionId, containerId, html) {
    const el = $(containerId);
    if (el) el.innerHTML = html;
    setSectionVisible(sectionId, has(html));
  }

  function setText(id, value, { multiline = false } = {}) {
    const el = $(id);
    if (!el) return;
    el.innerHTML = multiline ? escMultiline(value) : esc(value);
    el.hidden = !has(value);
  }

  // ---------- Sections ----------

  function renderHero(home, settings) {
    const hero = home.hero || {};
    setText("hero-eyebrow", hero.eyebrow);
    setText("hero-title", hero.title || settings.tagline || settings.name);
    setText("hero-subtitle", hero.subtitle);

    const media = $("hero-media");
    if (has(safeUrl(hero.imageUrl))) {
      media.innerHTML = `<img class="hero__img" src="${esc(safeUrl(hero.imageUrl))}" alt="${esc(hero.title || settings.name)}">`;
    } else if (has(safeUrl(settings.logoUrl))) {
      // No banner photo yet: show the logo on a clean card rather than an empty box.
      media.innerHTML = `<div class="hero__img hero__img--logo"><img src="${esc(safeUrl(settings.logoUrl))}" alt=""></div>`;
    } else {
      media.innerHTML = image("", "", "hero__img");
    }
  }

  function renderImpact(impact) {
    const html = impact
      .map(
        (i) => `
        <div class="stat">
          ${icon(i.icon || "favorite", "stat__icon")}
          <strong class="stat__value">${esc(i.value)}</strong>
          <span class="stat__label">${esc(i.label)}</span>
        </div>`
      )
      .join("");
    fill("impact", "impact-list", html);
  }

  function renderAbout(home, settings) {
    const about = home.about || {};
    setText("about-title", about.title || "Who We Are");
    $("about-intro").innerHTML = paragraphs(about.intro);
    $("about-media").innerHTML = image(about.imageUrl, about.title || "About us", "split__img");

    const mv = [
      has(home.mission) && `<div class="mv-card mv-card--mission">${icon("flag")}<div><h3>Our Mission</h3><p>${esc(home.mission)}</p></div></div>`,
      has(home.vision) && `<div class="mv-card mv-card--vision">${icon("visibility")}<div><h3>Our Vision</h3><p>${esc(home.vision)}</p></div></div>`,
    ]
      .filter(Boolean)
      .join("");
    $("mission-vision").innerHTML = mv;
    $("mission-vision").hidden = !mv;

    const regs = (settings.registration || []).filter((r) => has(r.value));
    $("registration-list").innerHTML = regs.map((r) => `<li><span>${esc(r.label)}:</span> ${esc(r.value)}</li>`).join("");
    $("registration-list").hidden = regs.length === 0;

    setSectionVisible("about", has(about.intro) || has(mv));
  }

  function renderPrograms(programs) {
    const html = programs
      .slice(0, limits.programs)
      .map(
        (p) => `
        <article class="program">
          <div class="program__icon">${icon(p.icon || "volunteer_activism")}</div>
          <h3 class="program__title">${esc(p.title)}</h3>
          <p class="program__text">${esc(p.summary)}</p>
        </article>`
      )
      .join("");
    fill("programs", "programs-list", html);
  }

  function renderProjects(projects) {
    const html = projects
      .slice(0, limits.projects)
      .map(
        (p) => `
        <article class="card">
          <div class="card__media">
            ${image(p.imageUrl, p.title, "card__img")}
            ${has(p.stage) ? `<span class="badge badge--${esc(p.stage)}">${esc(STAGE_LABELS[p.stage] || p.stage)}</span>` : ""}
          </div>
          <div class="card__body">
            ${has(p.location) ? `<p class="card__meta">${icon("location_on")} ${esc(p.location)}</p>` : ""}
            <h3 class="card__title">${esc(p.title)}</h3>
            <p class="card__text">${esc(p.summary)}</p>
          </div>
        </article>`
      )
      .join("");
    fill("projects", "projects-list", html);
  }

  function renderProcess(home) {
    const steps = (home.process || []).filter((s) => has(s.title));
    const html = steps
      .map(
        (s, i) => `
        <li class="step">
          <span class="step__num">${i + 1}</span>
          <div class="step__icon">${icon(s.icon || "check_circle")}</div>
          <h3 class="step__title">${esc(s.title)}</h3>
          <p class="step__text">${esc(s.text)}</p>
        </li>`
      )
      .join("");
    fill("process", "process-list", html);
  }

  function renderStories(stories) {
    const html = stories
      .slice(0, limits.stories)
      .map(
        (s) => `
        <article class="card story">
          <div class="card__media">
            ${image(s.imageUrl, s.title, "card__img")}
            ${has(s.category) ? `<span class="badge">${esc(s.category)}</span>` : ""}
          </div>
          <div class="card__body">
            <h3 class="card__title">${esc(s.title)}</h3>
            <p class="card__text">${esc(s.text)}</p>
            ${has(s.personName) ? `<p class="story__name">— ${esc(s.personName)}</p>` : ""}
          </div>
        </article>`
      )
      .join("");
    fill("stories", "stories-list", html);
  }

  function renderTransparency(home) {
    const t = home.transparency || {};
    const items = (t.items || []).filter((i) => has(i.title));
    setText("transparency-intro", t.intro);
    const html = items
      .map((i) => `<div class="tile">${icon(i.icon || "verified", "tile__icon")}<div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></div>`)
      .join("");
    fill("transparency", "transparency-list", html);
  }

  function renderTeam(team) {
    const leaders = team.filter((m) => !m.group || m.group === "leadership").slice(0, limits.team);
    const html = leaders
      .map((m) => {
        const photo = safeUrl(m.photoUrl)
          ? `<img class="member__photo" src="${esc(safeUrl(m.photoUrl))}" alt="${esc(m.name)}" loading="lazy">`
          : `<div class="member__photo member__photo--initials" aria-hidden="true">${esc(initials(m.name))}</div>`;
        return `
          <article class="member">
            ${photo}
            <h3 class="member__name">${esc(m.name)}</h3>
            ${has(m.role) ? `<p class="member__role">${esc(m.role)}</p>` : ""}
            ${has(m.bio) ? `<p class="member__bio">${esc(m.bio)}</p>` : ""}
          </article>`;
      })
      .join("");
    fill("team", "team-list", html);
  }

  function renderGallery(gallery) {
    const items = gallery.filter((g) => has(safeUrl(g.imageUrl))).slice(0, limits.gallery);
    const html = items
      .map(
        (g, i) => `
        <button class="gallery__item" type="button" data-index="${i}" aria-label="View photo${has(g.caption) ? `: ${esc(g.caption)}` : ""}">
          <img src="${esc(safeUrl(g.imageUrl))}" alt="${esc(g.caption || "Gallery photo")}" loading="lazy">
          ${icon("zoom_in", "gallery__zoom")}
        </button>`
      )
      .join("");
    fill("gallery", "gallery-list", html);
    bindLightbox(items);
  }

  function renderNews(news) {
    const html = news
      .slice(0, limits.news)
      .map((n) => {
        const isEvent = n.type === "event";
        return `
          <article class="card news">
            <div class="card__media">
              ${image(n.imageUrl, n.title, "card__img")}
              <span class="badge ${isEvent ? "badge--event" : ""}">${isEvent ? "Event" : "News"}</span>
            </div>
            <div class="card__body">
              <p class="card__meta">${icon(isEvent ? "event" : "calendar_today")} ${formatDate(n.date)}${has(n.location) ? ` · ${esc(n.location)}` : ""}</p>
              <h3 class="card__title">${esc(n.title)}</h3>
              <p class="card__text">${esc(n.summary)}</p>
            </div>
          </article>`;
      })
      .join("");
    fill("news", "news-list", html);
  }

  function renderSupport(home, settings) {
    const cta = home.cta || {};
    setText("cta-title", cta.title || "Be a part of something meaningful");
    setText("cta-text", cta.text);

    // Donation box appears only once the organisation has entered UPI or bank details.
    const d = settings.donation || {};
    const bank = d.bank || {};
    const rows = [
      ["Account name", bank.accountName],
      ["Account no.", bank.accountNumber],
      ["IFSC", bank.ifsc],
      ["Bank", bank.bankName],
      ["Branch", bank.branch],
    ].filter((r) => has(r[1]));
    const qr = safeUrl(d.qrUrl);
    const card = $("donate-card");
    if (qr || has(d.upiId) || rows.length) {
      card.innerHTML = `
        <h3>Donate directly</h3>
        ${qr ? `<img class="donate-card__qr" src="${esc(qr)}" alt="UPI QR code">` : ""}
        ${has(d.upiId) ? `<p class="donate-card__upi">UPI: <strong>${esc(d.upiId)}</strong></p>` : ""}
        ${rows.length ? `<dl class="donate-card__bank">${rows.map((r) => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>` : ""}
        ${has(d.taxNote) ? `<p class="donate-card__note">${esc(d.taxNote)}</p>` : ""}`;
      card.hidden = false;
    } else {
      card.hidden = true;
    }
  }

  function renderContact(settings) {
    const items = [
      has(settings.address) && `<li>${icon("location_on")}<div><span>Address</span>${escMultiline(settings.address)}</div></li>`,
      has(settings.phone) && `<li>${icon("call")}<div><span>Phone</span><a href="tel:${esc(settings.phone.replace(/\s/g, ""))}">${esc(settings.phone)}</a></div></li>`,
      has(settings.email) && `<li>${icon("mail")}<div><span>Email</span><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></div></li>`,
      has(settings.whatsapp) && `<li>${icon("chat")}<div><span>WhatsApp</span><a href="https://wa.me/${esc(settings.whatsapp.replace(/\D/g, ""))}" target="_blank" rel="noopener">${esc(settings.whatsapp)}</a></div></li>`,
    ]
      .filter(Boolean)
      .join("");
    $("contact-list").innerHTML = items;

    // Only Google Maps embed URLs are allowed inside the iframe.
    const map = String(settings.mapEmbedUrl || "");
    $("contact-map").innerHTML = /^https:\/\/www\.google\.com\/maps\/embed/.test(map)
      ? `<iframe src="${esc(map)}" title="Map to our office" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
      : `<div class="placeholder">${icon("map")}<span>Map will appear here</span></div>`;
    setSectionVisible("contact", has(items));
  }

  // ---------- Lightbox ----------

  function bindLightbox(items) {
    const box = $("lightbox");
    const img = $("lightbox-img");
    const caption = $("lightbox-caption");
    const close = () => {
      box.hidden = true;
      document.body.classList.remove("no-scroll");
    };

    $("gallery-list").onclick = (e) => {
      const btn = e.target.closest(".gallery__item");
      if (!btn) return;
      const item = items[Number(btn.dataset.index)];
      img.src = safeUrl(item.imageUrl);
      img.alt = item.caption || "Gallery photo";
      caption.textContent = item.caption || "";
      box.hidden = false;
      document.body.classList.add("no-scroll");
      box.querySelector(".lightbox__close").focus();
    };
    box.onclick = (e) => {
      if (e.target !== img) close();
    };
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !box.hidden) close();
    });
  }

  // ---------- Init ----------

  async function init() {
    const site = await SG.data.loadSite();
    const { settings, home } = site;

    SG.layout.renderHeader(settings);
    SG.layout.renderFooter(settings);

    renderHero(home, settings);
    renderImpact(site.impact);
    renderAbout(home, settings);
    renderPrograms(site.programs);
    renderProjects(site.projects);
    renderProcess(home);
    renderStories(site.stories);
    renderTransparency(home);
    renderTeam(site.team);
    renderGallery(site.gallery);
    renderNews(site.news);
    renderSupport(home, settings);
    renderContact(settings);

    if (site.source === "sample") document.body.dataset.mode = "sample";
    document.body.classList.remove("is-loading");

    // Re-apply the #hash scroll now that sections have their final height.
    const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target && !target.hidden) target.scrollIntoView();
  }

  document.addEventListener("DOMContentLoaded", init);

  return { init };
})();
