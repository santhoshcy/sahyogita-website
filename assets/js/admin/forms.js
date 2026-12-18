/**
 * Form engine: renders schema fields (see schemas.js) into an editor, keeps the
 * edited value in memory, and validates it.
 *
 *   const form = SG.forms.create(containerEl, fields, initialValue, { folder, onChange });
 *   form.getValue();   // plain object ready to save
 *   form.validate();   // [] when valid, otherwise [{ label, message }]
 *   form.isBusy();     // true while a photo is uploading
 *
 * Attaches: SG.forms
 */
"use strict";

window.SG = window.SG || {};

SG.forms = (() => {
  const { esc, safeUrl, icon } = SG.utils;

  // ---------- Path helpers ("hero.title", "process.2.text") ----------

  const join = (base, key) => (key === "" || key === undefined ? base : base ? `${base}.${key}` : String(key));

  function getPath(obj, path) {
    if (!path) return obj;
    return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }

  function setPath(obj, path, value) {
    const keys = path.split(".");
    let o = obj;
    keys.slice(0, -1).forEach((k, i) => {
      if (o[k] == null || typeof o[k] !== "object") o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      o = o[k];
    });
    o[keys[keys.length - 1]] = value;
  }

  const countWords = (text) => String(text || "").trim().split(/\s+/).filter(Boolean).length;
  const isEmpty = (v) => v === undefined || v === null || String(v).trim() === "";

  // ---------- Rendering ----------

  function counterHtml(field, value) {
    if (!field.words) return "";
    const [min, max] = field.words;
    const n = countWords(value);
    const state = n === 0 ? "" : n < min ? "is-under" : n > max ? "is-over" : "is-ok";
    const range = min ? `${min}–${max}` : `up to ${max}`;
    return `<span class="counter ${state}" data-counter>${n} words <span class="counter__range">(aim for ${range})</span></span>`;
  }

  function hintHtml(field) {
    const parts = [];
    if (field.hint) parts.push(esc(field.hint));
    if (field.type === "image" && field.image) parts.push(`<strong>Photo:</strong> ${esc(field.image.label)}.`);
    return parts.length ? `<p class="field__hint">${parts.join(" ")}</p>` : "";
  }

  function labelHtml(field, id) {
    return `<label class="field__label" for="${id}">${esc(field.label)}${field.required ? ' <span class="req" title="Required">*</span>' : ""}</label>`;
  }

  let uid = 0;
  const nextId = () => `f${++uid}`;

  function renderInput(field, path, value) {
    const id = nextId();
    const common = `id="${id}" data-path="${esc(path)}" ${field.placeholder ? `placeholder="${esc(field.placeholder)}"` : ""}`;
    let control;

    switch (field.type) {
      case "textarea":
        control = `<textarea class="input" rows="${field.rows || 4}" ${common}>${esc(value)}</textarea>`;
        break;
      case "select": {
        const opts = (field.options || [])
          .map((o) => `<option value="${esc(o.value)}" ${o.value === (value ?? field.options[0].value) ? "selected" : ""}>${esc(o.label)}</option>`)
          .join("");
        control = `<select class="input" ${common}>${opts}</select>`;
        break;
      }
      case "toggle":
        control = `<label class="switch"><input type="checkbox" ${common} ${value ? "checked" : ""}><span class="switch__track"></span></label>`;
        break;
      case "icon":
        return renderIconField(field, path, value, id);
      case "image":
        return renderImageField(field, path, value, id);
      default: {
        const type = { email: "email", tel: "tel", url: "url", date: "date" }[field.type] || "text";
        control = `<input class="input" type="${type}" value="${esc(value)}" ${common}>`;
      }
    }

    return `
      <div class="field" data-field="${esc(path)}">
        ${labelHtml(field, id)}
        ${control}
        <div class="field__foot">${hintHtml(field)}${counterHtml(field, value)}</div>
        <p class="field__error" data-error></p>
      </div>`;
  }

  function renderIconField(field, path, value, id) {
    const current = value || "favorite";
    const grid = SG.schemas.ICONS.map(
      (name) =>
        `<button type="button" class="icon-grid__btn ${name === current ? "is-selected" : ""}" data-action="icon-pick" data-path="${esc(path)}" data-value="${name}" title="${name.replace(/_/g, " ")}">${icon(name)}</button>`
    ).join("");
    return `
      <div class="field field--icon" data-field="${esc(path)}">
        <span class="field__label" id="${id}">${esc(field.label)}</span>
        <button type="button" class="icon-current" data-action="icon-toggle" aria-describedby="${id}">
          ${icon(current)} <span>Change icon</span>
        </button>
        <div class="icon-grid" hidden>${grid}</div>
      </div>`;
  }

  function renderImageField(field, path, value, id) {
    const url = safeUrl(value);
    const shownUrl = url && !/^(https?:|\/)/.test(url) ? `../${url}` : url; // relative site paths, seen from /admin/
    const preview = url
      ? `<img src="${esc(shownUrl)}" alt="" class="image-field__img">`
      : `<div class="image-field__empty">${icon("add_photo_alternate")}<span>No photo yet</span></div>`;
    return `
      <div class="field field--image" data-field="${esc(path)}">
        ${labelHtml(field, id)}
        <div class="image-field">
          <div class="image-field__preview">${preview}</div>
          <div class="image-field__actions">
            <button type="button" class="btn-admin btn-admin--secondary" data-action="img-pick" data-path="${esc(path)}">
              ${icon("upload")} ${url ? "Replace photo" : "Upload photo"}
            </button>
            ${url ? `<button type="button" class="btn-admin btn-admin--ghost" data-action="img-remove" data-path="${esc(path)}">${icon("delete")} Remove</button>` : ""}
            <button type="button" class="link-btn" data-action="img-link" data-path="${esc(path)}">or paste a link</button>
            <input type="file" accept="image/*" hidden id="${id}" data-file-for="${esc(path)}">
            <p class="image-field__status" data-status></p>
          </div>
        </div>
        <div class="field__foot">${hintHtml(field)}</div>
        <p class="field__error" data-error></p>
      </div>`;
  }

  function renderList(field, path, value) {
    const rows = Array.isArray(value) ? value : [];
    const noun = field.itemLabel || "item";
    const rowsHtml = rows
      .map((row, i) => {
        const rowPath = join(path, i);
        return `
          <div class="list-row">
            <div class="list-row__head">
              <span class="list-row__title">${esc(noun.charAt(0).toUpperCase() + noun.slice(1))} ${i + 1}</span>
              <span class="list-row__tools">
                <button type="button" class="icon-btn" data-action="list-up" data-path="${esc(path)}" data-index="${i}" ${i === 0 ? "disabled" : ""} title="Move up">${icon("arrow_upward")}</button>
                <button type="button" class="icon-btn" data-action="list-down" data-path="${esc(path)}" data-index="${i}" ${i === rows.length - 1 ? "disabled" : ""} title="Move down">${icon("arrow_downward")}</button>
                <button type="button" class="icon-btn icon-btn--danger" data-action="list-remove" data-path="${esc(path)}" data-index="${i}" title="Remove">${icon("delete")}</button>
              </span>
            </div>
            <div class="list-row__fields">${renderFields(field.fields, rowPath, row || {})}</div>
          </div>`;
      })
      .join("");
    const canAdd = !field.max || rows.length < field.max;
    return `
      <fieldset class="group group--list" data-field="${esc(path)}">
        <legend class="group__title">${esc(field.label)}</legend>
        ${field.hint ? `<p class="field__hint">${esc(field.hint)}</p>` : ""}
        <div class="list">${rowsHtml || `<p class="list__empty">No ${noun}s yet.</p>`}</div>
        ${canAdd ? `<button type="button" class="btn-admin btn-admin--secondary" data-action="list-add" data-path="${esc(path)}">${icon("add")} Add ${esc(noun)}</button>` : `<p class="field__hint">Maximum of ${field.max} reached.</p>`}
      </fieldset>`;
  }

  function renderFields(fields, base, value) {
    return fields
      .map((field) => {
        const path = join(base, field.key);
        if (field.type === "group") {
          return `
            <fieldset class="group">
              <legend class="group__title">${esc(field.label)}</legend>
              ${field.hint ? `<p class="field__hint">${esc(field.hint)}</p>` : ""}
              <div class="group__fields">${renderFields(field.fields, path, field.key ? getPath(value, field.key) || {} : value)}</div>
            </fieldset>`;
        }
        if (field.type === "list") return renderList(field, path, getPath(value, field.key));
        return renderInput(field, path, getPath(value, field.key));
      })
      .join("");
  }

  // ---------- Validation ----------

  function validateFields(fields, base, value, errors) {
    fields.forEach((field) => {
      const path = join(base, field.key);
      if (field.type === "group") {
        validateFields(field.fields, path, field.key ? getPath(value, field.key) || {} : value, errors);
        return;
      }
      const v = getPath(value, field.key);
      if (field.type === "list") {
        (Array.isArray(v) ? v : []).forEach((row, i) => validateFields(field.fields, join(path, i), row || {}, errors));
        return;
      }
      if (field.required && isEmpty(v)) {
        errors.push({ path, label: field.label, message: `${field.label} is required.` });
      } else if (!isEmpty(v) && field.pattern && !new RegExp(field.pattern).test(String(v))) {
        errors.push({ path, label: field.label, message: field.patternMessage || `${field.label} is not valid.` });
      } else if (!isEmpty(v) && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) {
        errors.push({ path, label: field.label, message: "Please enter a valid email address." });
      } else if (!isEmpty(v) && field.type === "url" && !/^https?:\/\//i.test(String(v))) {
        errors.push({ path, label: field.label, message: "Links must start with https://" });
      }
    });
    return errors;
  }

  /** Find a field definition by its (index-free) path, e.g. "process.title". */
  function findField(fields, keys) {
    for (const f of fields) {
      if (f.type === "group" && !f.key) {
        const found = findField(f.fields, keys);
        if (found) return found;
        continue;
      }
      if (f.key !== keys[0]) continue;
      if (keys.length === 1) return f;
      if (f.fields) return findField(f.fields, keys.slice(1));
    }
    return null;
  }

  // ---------- Controller ----------

  /**
   * Create an editor inside `container`.
   * @param {HTMLElement} container
   * @param {object[]} fields schema fields
   * @param {object} initial initial value (not mutated)
   * @param {{folder?: string, onChange?: Function}} [options]
   */
  function create(container, fields, initial, options = {}) {
    const state = JSON.parse(JSON.stringify(initial || {}));
    let busy = 0;
    let dirty = false;

    const fieldFor = (path) => findField(fields, path.split(".").filter((k) => !/^\d+$/.test(k)));

    function render() {
      const scroll = window.scrollY;
      container.innerHTML = renderFields(fields, "", state);
      window.scrollTo(0, scroll);
    }

    function changed() {
      dirty = true;
      if (options.onChange) options.onChange(state);
    }

    function onInput(e) {
      const el = e.target;
      const path = el.dataset.path;
      if (!path) return;
      const value = el.type === "checkbox" ? el.checked : el.value;
      setPath(state, path, value);
      const wrap = el.closest(".field");
      if (wrap) {
        wrap.classList.remove("has-error");
        const f = fieldFor(path);
        const counter = wrap.querySelector("[data-counter]");
        if (counter && f) counter.outerHTML = counterHtml(f, value);
      }
      changed();
    }

    async function uploadFile(path, file) {
      const field = fieldFor(path);
      const wrap = container.querySelector(`[data-field="${CSS.escape(path)}"]`);
      const status = wrap && wrap.querySelector("[data-status]");
      busy += 1;
      if (status) status.textContent = "Resizing and uploading…";
      wrap && wrap.classList.add("is-uploading");
      try {
        const { url, warning } = await SG.images.processAndUpload(file, field.image, {
          keepPng: field.keepPng,
          folder: options.folder,
        });
        setPath(state, path, url);
        changed();
        render();
        const newStatus = container.querySelector(`[data-field="${CSS.escape(path)}"] [data-status]`);
        if (newStatus) {
          newStatus.textContent = warning || "Photo uploaded. Remember to save.";
          newStatus.classList.toggle("is-warning", Boolean(warning));
        }
      } catch (err) {
        if (status) {
          status.textContent = err.message;
          status.classList.add("is-error");
        }
      } finally {
        busy -= 1;
        wrap && wrap.classList.remove("is-uploading");
      }
    }

    function onClick(e) {
      const btn = e.target.closest("[data-action]");
      if (!btn || !container.contains(btn)) return;
      const { action, path } = btn.dataset;
      const index = Number(btn.dataset.index);

      if (action === "list-add") {
        const list = getPath(state, path) || [];
        list.push({});
        setPath(state, path, list);
        changed();
        render();
      } else if (action === "list-remove") {
        if (!window.confirm("Remove this entry?")) return;
        getPath(state, path).splice(index, 1);
        changed();
        render();
      } else if (action === "list-up" || action === "list-down") {
        const list = getPath(state, path);
        const to = action === "list-up" ? index - 1 : index + 1;
        [list[index], list[to]] = [list[to], list[index]];
        changed();
        render();
      } else if (action === "icon-toggle") {
        const grid = btn.parentElement.querySelector(".icon-grid");
        grid.hidden = !grid.hidden;
      } else if (action === "icon-pick") {
        setPath(state, path, btn.dataset.value);
        changed();
        render();
      } else if (action === "img-pick") {
        container.querySelector(`[data-file-for="${CSS.escape(path)}"]`).click();
      } else if (action === "img-remove") {
        if (!window.confirm("Remove this photo?")) return;
        setPath(state, path, "");
        changed();
        render();
      } else if (action === "img-link") {
        const url = window.prompt("Paste the full link to the photo (starting with https://):", getPath(state, path) || "");
        if (url === null) return;
        if (url && !/^https:\/\//i.test(url.trim())) {
          window.alert("The link must start with https://");
          return;
        }
        setPath(state, path, url.trim());
        changed();
        render();
      }
    }

    function onFile(e) {
      const input = e.target;
      if (!input.dataset.fileFor || !input.files.length) return;
      uploadFile(input.dataset.fileFor, input.files[0]);
      input.value = "";
    }

    container.addEventListener("input", onInput);
    container.addEventListener("change", (e) => (e.target.type === "file" ? onFile(e) : onInput(e)));
    container.addEventListener("click", onClick);
    render();

    return {
      getValue: () => JSON.parse(JSON.stringify(state)),
      isBusy: () => busy > 0,
      isDirty: () => dirty,
      markSaved: () => { dirty = false; },
      /** Validate, highlight problem fields and return the list of errors. */
      validate() {
        container.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
        const errors = validateFields(fields, "", state, []);
        errors.forEach((err) => {
          const wrap = container.querySelector(`[data-field="${CSS.escape(err.path)}"]`);
          if (!wrap) return;
          wrap.classList.add("has-error");
          const slot = wrap.querySelector("[data-error]");
          if (slot) slot.textContent = err.message;
        });
        const first = container.querySelector(".has-error");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return errors;
      },
    };
  }

  return { create, countWords };
})();
