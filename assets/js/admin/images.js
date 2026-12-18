/**
 * Image handling for the admin portal:
 *   1. resize and compress in the browser (so phone photos upload fast and stay small)
 *   2. upload to Cloudinary with an unsigned upload preset
 *
 * Attaches: SG.images
 */
"use strict";

window.SG = window.SG || {};

SG.images = (() => {
  const MAX_INPUT_BYTES = 25 * 1024 * 1024; // refuse files over 25 MB before even reading them
  const JPEG_QUALITY = 0.82;

  /** @returns {boolean} true when Cloudinary is configured in config.js */
  function isConfigured() {
    const c = SG.config.cloudinary || {};
    return Boolean(c.cloudName && c.uploadPreset);
  }

  /**
   * Decode an image file into an <img> element.
   * @param {File} file
   * @returns {Promise<HTMLImageElement>}
   */
  function decode(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("This file could not be read as an image. Please use a JPG or PNG photo."));
      };
      img.src = url;
    });
  }

  /**
   * Resize an image to fit within width × height (never enlarges) and compress it.
   * @param {File} file
   * @param {{width:number, height:number}} target
   * @param {{keepPng?: boolean}} [opts] keepPng preserves transparency (logos, QR codes)
   * @returns {Promise<{blob: Blob, width: number, height: number, sourceWidth: number, sourceHeight: number}>}
   */
  async function resize(file, target, opts = {}) {
    if (!file || !/^image\//.test(file.type)) throw new Error("Please choose a photo (JPG or PNG).");
    if (file.size > MAX_INPUT_BYTES) throw new Error("This file is larger than 25 MB. Please choose a smaller photo.");

    const img = await decode(file);
    const sourceWidth = img.naturalWidth;
    const sourceHeight = img.naturalHeight;
    const scale = Math.min(1, target.width / sourceWidth, target.height / sourceHeight);
    const width = Math.round(sourceWidth * scale);
    const height = Math.round(sourceHeight * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const asPng = opts.keepPng && file.type === "image/png";
    if (!asPng) {
      // JPEG has no transparency: paint white behind transparent areas.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, asPng ? "image/png" : "image/jpeg", asPng ? undefined : JPEG_QUALITY)
    );
    if (!blob) throw new Error("The photo could not be processed. Please try another one.");
    return { blob, width, height, sourceWidth, sourceHeight };
  }

  /**
   * Upload a blob to Cloudinary.
   * @param {Blob} blob
   * @param {string} [folder] Cloudinary folder, e.g. "sahyogita/gallery"
   * @returns {Promise<string>} the HTTPS URL of the uploaded image
   */
  async function upload(blob, folder = "sahyogita") {
    if (!isConfigured()) throw new Error("Photo uploads are not set up yet (Cloudinary settings missing in config.js).");
    const { cloudName, uploadPreset } = SG.config.cloudinary;
    const form = new FormData();
    form.append("file", blob);
    form.append("upload_preset", uploadPreset);
    form.append("folder", folder);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: "POST",
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.secure_url) {
      const reason = (data.error && data.error.message) || `HTTP ${res.status}`;
      throw new Error(`Upload failed: ${reason}`);
    }
    return data.secure_url;
  }

  /**
   * Resize then upload. Returns the URL plus a warning when the source was smaller than recommended.
   * @param {File} file
   * @param {{width:number, height:number}} target
   * @param {{keepPng?: boolean, folder?: string}} [opts]
   * @returns {Promise<{url: string, warning: string}>}
   */
  async function processAndUpload(file, target, opts = {}) {
    const r = await resize(file, target, opts);
    const minSide = Math.min(target.width, target.height) * 0.6;
    const warning =
      Math.max(r.sourceWidth, r.sourceHeight) < minSide
        ? `This photo is small (${r.sourceWidth} × ${r.sourceHeight} px) and may look blurry. A larger photo is recommended.`
        : "";
    const url = await upload(r.blob, opts.folder);
    return { url, warning };
  }

  return { isConfigured, resize, upload, processAndUpload };
})();
