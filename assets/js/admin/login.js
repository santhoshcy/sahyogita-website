/**
 * Admin login page (admin/index.html).
 * Signs in with Firebase Auth, checks the user is an active admin, then opens the portal.
 * Attaches: SG.login
 */
"use strict";

window.SG = window.SG || {};

SG.login = (() => {
  const { $ } = SG.utils;

  function showMessage(text, type = "error") {
    const box = $("login-message");
    box.textContent = text;
    box.className = `login__message login__message--${type}`;
    box.hidden = !text;
  }

  function setBusy(busy) {
    $("login-btn").disabled = busy;
    $("login-btn").textContent = busy ? "Signing in…" : "Sign in";
  }

  async function onSubmit(e) {
    e.preventDefault();
    const email = $("email").value;
    const password = $("password").value;
    if (!email || !password) return showMessage("Please enter your email and password.");
    setBusy(true);
    showMessage("");
    try {
      const { user } = await SG.store.signIn(email, password);
      const admin = await SG.store.loadAdmin(user);
      if (!admin) {
        await SG.store.signOut();
        setBusy(false);
        return showMessage("This account does not have access to the portal. Please contact the administrator.");
      }
      location.replace("app.html");
    } catch (err) {
      setBusy(false);
      showMessage(SG.store.friendlyError(err));
    }
  }

  async function onForgot() {
    const email = $("email").value.trim();
    if (!email) return showMessage("Type your email address above, then click “Forgot password?” again.", "info");
    try {
      await SG.store.sendPasswordReset(email);
    } catch (err) {
      // Same message either way, so the form does not reveal which emails have accounts.
    }
    showMessage("If this email has portal access, a password reset link has been sent. Please check your inbox and spam folder.", "success");
  }

  async function init() {
    $("login-form").addEventListener("submit", onSubmit);
    $("forgot-btn").addEventListener("click", onForgot);
    $("toggle-pw").addEventListener("click", () => {
      const input = $("password");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      $("toggle-pw").setAttribute("aria-label", show ? "Hide password" : "Show password");
      $("toggle-pw").querySelector("span").textContent = show ? "visibility_off" : "visibility";
    });

    if (new URLSearchParams(location.search).get("denied")) {
      showMessage("Your account does not have access to the portal. Please contact the administrator.");
    }
    if (!SG.data.isConfigured()) {
      showMessage("The portal is not connected to a database yet. See docs/SETUP.md.", "info");
      $("login-btn").disabled = true;
      return;
    }
    // Already signed in? Go straight to the portal.
    try {
      const user = await SG.store.waitForUser();
      if (user && (await SG.store.loadAdmin(user))) location.replace("app.html");
    } catch (err) {
      showMessage(SG.store.friendlyError(err));
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  return { init };
})();
