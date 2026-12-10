
(() => {
  "use strict";

  const LOCK_TIMEOUT = 2 * 60 * 1000;
  let unlocked = false;
  let lockTimer;

  const protectedSelectors = [
    "[data-protected-edit]",
    ".edit-profile",
    ".save-profile",
    "#saveProfile",
    "#publishProfile"
  ];

  function setLocked(value) {
    unlocked = !value;
    document.body.classList.toggle("editing-locked", value);

    document.querySelectorAll(protectedSelectors.join(",")).forEach(el => {
      el.disabled = value;
      el.setAttribute("aria-disabled", String(value));
    });

    const button = document.getElementById("unlockEditing");
    if (button) {
      button.textContent = value
        ? "🔒 Unlock Editing"
        : "✓ Editing Unlocked";
    }

    if (value) {
      window.dispatchEvent(new Event("tapfolio:locked"));
    } else {
      window.dispatchEvent(new Event("tapfolio:unlocked"));
    }
  }

  function resetTimer() {
    clearTimeout(lockTimer);
    if (unlocked) {
      lockTimer = setTimeout(() => setLocked(true), LOCK_TIMEOUT);
    }
  }

  async function unlockEditing() {
    const button = document.getElementById("unlockEditing");
    if (button) button.disabled = true;

    try {
      /*
       * A real WebAuthn passkey requires:
       * 1. A registered credential.
       * 2. A server-generated authentication challenge.
       * 3. Server-side signature verification.
       *
       * Do not treat a successful local animation or browser prompt
       * as proof of authentication.
       */
      if (!window.PublicKeyCredential ||
          !navigator.credentials) {
        alert(
          "Passkey authentication is not available in this browser. " +
          "Use your account's secure sign-in instead."
        );
        return;
      }

      alert(
        "Passkey support is available. Complete the secure " +
        "server-side passkey setup before enabling editing."
      );
    } finally {
      if (button) button.disabled = false;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setLocked(true);

    const button = document.getElementById("unlockEditing");
    if (button) {
      button.addEventListener("click", unlockEditing);
    }

    document.addEventListener("input", resetTimer, true);
    document.addEventListener("click", resetTimer, true);
  });

  window.TAPFOLIO_SECURITY = {
    lock: () => setLocked(true),
    isUnlocked: () => unlocked
  };
})();
