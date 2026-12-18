/**
 * Admin data access: the only portal code that talks to Firebase.
 * Wraps Firebase Auth and Firestore (compat SDK) behind small async functions,
 * and records every change in the activity log.
 *
 * Attaches: SG.store
 */
"use strict";

window.SG = window.SG || {};

SG.store = (() => {
  let fb = null; // firebase namespace
  let db = null;
  let auth = null;
  let currentAdmin = null; // { uid, email, name, role }

  /** Load the SDK (app, firestore, auth) and initialise once. */
  async function init() {
    if (fb) return fb;
    fb = await SG.data.initFirebase(["auth"]);
    db = fb.firestore();
    auth = fb.auth();
    return fb;
  }

  const now = () => fb.firestore.FieldValue.serverTimestamp();

  // ---------- Authentication ----------

  /**
   * Resolve once Firebase knows whether someone is signed in.
   * @returns {Promise<object|null>} Firebase user or null
   */
  async function waitForUser() {
    await init();
    return new Promise((resolve) => {
      const stop = auth.onAuthStateChanged((user) => {
        stop();
        resolve(user);
      });
    });
  }

  async function signIn(email, password) {
    await init();
    return auth.signInWithEmailAndPassword(email.trim(), password);
  }

  async function signOut() {
    await init();
    currentAdmin = null;
    return auth.signOut();
  }

  async function sendPasswordReset(email) {
    await init();
    return auth.sendPasswordResetEmail(email.trim());
  }

  async function changePassword(currentPassword, newPassword) {
    await init();
    const user = auth.currentUser;
    const cred = fb.auth.EmailAuthProvider.credential(user.email, currentPassword);
    await user.reauthenticateWithCredential(cred);
    await user.updatePassword(newPassword);
    await log("Changed own password", "account");
  }

  /**
   * Check that the signed-in user has an active record in /admins.
   * @param {object} user Firebase user
   * @returns {Promise<object|null>} admin profile, or null when not authorised
   */
  async function loadAdmin(user) {
    await init();
    const snap = await db.doc(`admins/${user.uid}`).get();
    if (!snap.exists || snap.data().active !== true) return null;
    currentAdmin = { uid: user.uid, email: user.email, ...snap.data() };
    return currentAdmin;
  }

  const admin = () => currentAdmin;

  // ---------- Documents ----------

  async function getDoc(path) {
    await init();
    const snap = await db.doc(path).get();
    return snap.exists ? snap.data() : null;
  }

  /**
   * Replace a single document (settings/site, pages/home).
   * @param {string} path
   * @param {object} data
   * @param {string} label human-readable name for the activity log
   */
  async function saveDoc(path, data, label) {
    await init();
    await db.doc(path).set({ ...stripMeta(data), updatedAt: now(), updatedBy: currentAdmin.uid });
    await log("Updated", label || path);
  }

  // ---------- Collections ----------

  /** All items in a collection (drafts included), sorted by `order`. */
  async function list(collection) {
    await init();
    const snap = await db.collection(collection).get();
    return SG.utils.byOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  async function add(collection, data, label) {
    await init();
    const ref = await db.collection(collection).add({
      ...stripMeta(data),
      published: data.published === true,
      createdAt: now(),
      updatedAt: now(),
      updatedBy: currentAdmin.uid,
    });
    await log("Added", `${label || collection}: ${titleOf(data)}`);
    return ref.id;
  }

  async function update(collection, id, data, label) {
    await init();
    await db.collection(collection).doc(id).set(
      { ...stripMeta(data), published: data.published === true, updatedAt: now(), updatedBy: currentAdmin.uid },
      { merge: true }
    );
    await log("Updated", `${label || collection}: ${titleOf(data)}`);
  }

  /** Change only some fields (publish toggle, re-ordering) without logging each one separately. */
  async function patch(collection, id, fields) {
    await init();
    await db.collection(collection).doc(id).update({ ...fields, updatedAt: now(), updatedBy: currentAdmin.uid });
  }

  async function remove(collection, id, label) {
    await init();
    await db.collection(collection).doc(id).delete();
    await log("Deleted", label || `${collection}/${id}`);
  }

  /**
   * Save a new order for many items at once (atomic batch).
   * @param {string} collection
   * @param {string[]} ids in the desired order
   */
  async function reorder(collection, ids) {
    await init();
    const batch = db.batch();
    ids.forEach((id, i) => batch.update(db.collection(collection).doc(id), { order: i + 1 }));
    await batch.commit();
  }

  // ---------- Activity log ----------

  async function log(action, target) {
    try {
      await db.collection("activityLog").add({
        at: now(),
        by: currentAdmin ? currentAdmin.uid : null,
        byName: currentAdmin ? currentAdmin.name || currentAdmin.email : null,
        action,
        target: String(target || "").slice(0, 200),
      });
    } catch (err) {
      // The log must never block real work.
      console.warn("[SG.store] activity log failed:", err.message);
    }
  }

  async function recentActivity(limit = 10) {
    await init();
    const snap = await db.collection("activityLog").orderBy("at", "desc").limit(limit).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  // ---------- Helpers ----------

  /**
   * Remove fields the server manages, so stale values are never written back,
   * and drop `undefined` values (Firestore rejects them).
   */
  function stripMeta(data) {
    const { id, createdAt, updatedAt, updatedBy, ...rest } = data || {};
    return JSON.parse(JSON.stringify(rest));
  }

  function titleOf(data) {
    return data.title || data.name || data.caption || data.label || data.value || "(untitled)";
  }

  /** Turn Firebase error codes into plain language for NGO staff. */
  function friendlyError(err) {
    const code = (err && err.code) || "";
    const messages = {
      "auth/invalid-credential": "Email or password is incorrect.",
      "auth/wrong-password": "Email or password is incorrect.",
      "auth/user-not-found": "Email or password is incorrect.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
      "auth/network-request-failed": "No internet connection. Please check your network and try again.",
      "auth/weak-password": "The new password must have at least 6 characters.",
      "auth/requires-recent-login": "Please sign out and sign in again, then retry.",
      "permission-denied": "You don't have permission to do this. Please contact the administrator.",
      unavailable: "The server could not be reached. Please check your internet connection.",
    };
    return messages[code] || (err && err.message) || "Something went wrong. Please try again.";
  }

  return {
    init, waitForUser, signIn, signOut, sendPasswordReset, changePassword, loadAdmin, admin,
    getDoc, saveDoc, list, add, update, patch, remove, reorder, log, recentActivity, friendlyError,
  };
})();
