/**
 * Site configuration.
 *
 * This is the only file that differs between environments.
 * - Leave `firebase.apiKey` empty to run in SAMPLE MODE (content from data/sample-data.js).
 * - Paste the web-app config from Firebase console → Project settings → Your apps
 *   to switch to FIRESTORE MODE.
 *
 * Firebase web config values are not secrets. Data is protected by firebase/firestore.rules.
 */
"use strict";

window.SG = window.SG || {};

SG.config = Object.freeze({
  /** Firebase web-app configuration. */
    firebase: {
    apiKey: "AIzaSyCG_LVXReoDxkZu3FgHTqbhqK4_xW2Ic60",
    authDomain: "sahyogita-ngo.firebaseapp.com",
    projectId: "sahyogita-ngo",
    storageBucket: "sahyogita-ngo.firebasestorage.app",
    messagingSenderId: "540239191484",
    appId: "1:540239191484:web:dcd4fd11355f0c67015fb9",
  },

  /** Firebase JS SDK version loaded from the gstatic CDN (compat build). */
  firebaseSdkVersion: "10.14.1",

   /** Cloudinary unsigned-upload settings (used by the admin portal). */
  cloudinary: {
    cloudName: "eoffqtd0",
    uploadPreset: "sahyogita_unsigned",
  },

  /** How many items the home page shows per section; the rest are on inner pages. */
  homeLimits: {
    programs: 6,
    projects: 3,
    stories: 3,
    team: 4,
    gallery: 8,
    news: 3,
  },

  /** Milliseconds to wait for Firestore before falling back to sample content. */
  dataTimeoutMs: 8000,
});
