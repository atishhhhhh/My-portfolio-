
/* ==========================================
   TAPFOLIO — LIQUID OS 26
   Complete Dashboard Controller
========================================== */

(() => {
  "use strict";

  /* ---------- CONFIGURATION ---------- */

  const supabaseClient = window.supabaseClient;

  if (!supabaseClient) {
    console.error("TAPFOLIO: Supabase client not found.");
    alert("Connection error. Please check config.js.");
    return;
  }

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  let currentUser = null;
  let profile = {};
  let clockTimer = null;
  let isUnlocked = false;
  let lockTimer = null;

  const DEFAULT_SETTINGS = {
    timezone: "Asia/Kuala_Lumpur",
    theme: "dark"
  };

  /* ---------- SETTINGS ---------- */

  function getSettings() {
    try {
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(
          localStorage.getItem("tapfolio_settings") || "{}"
        )
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    const updated = {
      ...getSettings(),
      ...settings
    };

    localStorage.setItem(
      "tapfolio_settings",
      JSON.stringify(updated)
    );

    return updated;
  }

  /* ---------- AUTHENTICATION ---------- */

  async function checkAuthentication() {
    try {
      const { data, error } =
        await supabaseClient.auth.getSession();

      if (error) throw error;

      if (!data.session) {
        window.location.href = "login.html";
        return false;
      }

      currentUser = data.session.user;
      return true;

    } catch (error) {
      console.error("Authentication error:", error);
      alert("Unable to verify your session. Please log in again.");
      window.location.href = "login.html";
      return false;
    }
  }

  /* ---------- LIVE CLOCK ---------- */

  function updateClock() {
    const settings = getSettings();
    const timezone = settings.timezone;

    const now = new Date();

    try {
      const timeText = new Intl.DateTimeFormat("en-MY", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);

      const dateText = new Intl.DateTimeFormat("en-MY", {
        timeZone: timezone,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);

      const elements = {
        "#live-clock": timeText,
        "#live-date": dateText,
        "#timezone-label": timezone,
        "#live-clock-card": timeText,
        "#live-date-card": dateText,
        "#timezone-label-card": timezone
      };

      Object.entries(elements).forEach(([selector, value]) => {
        const element = $(selector);
        if (element) element.textContent = value;
      });

    } catch (error) {
      console.error("Clock error:", error);

      const clock = $("#live-clock");
      if (clock) clock.textContent = "Clock unavailable";
    }
  }

  function startClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
    }

    updateClock();
    clockTimer = setInterval(updateClock, 1000);
  }

  function setupTimezone() {
    const select = $("#settings-timezone");
    if (!select) return;

    const timezone = getSettings().timezone;

    const available = [...select.options].some(
      option => option.value === timezone
    );

    select.value = available
      ? timezone
      : "Asia/Kuala_Lumpur";

    if (!available) {
      saveSettings({ timezone: "Asia/Kuala_Lumpur" });
    }

    select.addEventListener("change", () => {
      saveSettings({
        timezone: select.value
      });

      updateClock();
    });
  }

  /* ---------- APPEARANCE ---------- */

  function applyAppearance() {
    const theme = getSettings().theme;

    document.documentElement.dataset.theme = theme;

    const select = $("#theme-select");

    if (select) {
      select.value = theme;
    }
  }

  function setupAppearance() {
    const select = $("#theme-select");
    if (!select) return;

    select.addEventListener("change", () => {
      saveSettings({ theme: select.value });
      applyAppearance();
    });
  }

  /* ---------- PROFILE ---------- */

  function updateProfileDisplay() {
    const name = profile.display_name || "Your name";
    const bio = profile.bio || "Your story starts here.";
    const skills = profile.skills || "Not added yet";
    const website = profile.website || "Not added yet";
    const instagram = profile.instagram || "Not added yet";

    // Update duplicate IDs safely.
    $$("#profile-name").forEach(el => {
      el.textContent = name;
    });

    $$("#profile-email").forEach(el => {
      el.textContent = currentUser?.email || "No email";
    });

    $$("#profile-initials").forEach(el => {
      el.textContent = getInitials(name);
    });

    const welcome = $("#welcome-name");
    if (welcome) welcome.textContent = name;

    const bioElement = $("#profile-bio");
    if (bioElement) bioElement.textContent = bio;

    const avatar = $("#profile-avatar");
    if (avatar) avatar.textContent = getInitials(name);

    const skillElement = $("#profile-skills");
    if (skillElement) skillElement.textContent = skills;

    const websiteElement = $("#profile-website");
    if (websiteElement) websiteElement.textContent = website;

    const instagramElement = $("#profile-instagram");
    if (instagramElement) instagramElement.textContent = instagram;

    const settingsEmail = $("#settings-email");
    if (settingsEmail) {
      settingsEmail.textContent = currentUser?.email || "No email";
    }
  }

  function getInitials(name) {
    return String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join("") || "T";
  }

  async function loadProfile() {
    try {
      const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (error) throw error;

      profile = data || {
        id: currentUser.id,
        display_name:
          currentUser.user_metadata?.display_name || "",
        bio: "",
        skills: "",
        website: "",
        instagram: ""
      };

      updateProfileDisplay();
      fillEditor();

    } catch (error) {
      console.error("Profile loading error:", error);
      alert("Your profile could not be loaded: " + error.message);
    }
  }

  function fillEditor() {
    const fields = {
      "#edit-name": profile.display_name || "",
      "#edit-bio": profile.bio || "",
      "#edit-skills": profile.skills || "",
      "#edit-website": profile.website || "",
      "#edit-instagram": profile.instagram || ""
    };

    Object.entries(fields).forEach(([selector, value]) => {
      const element = $(selector);
      if (element) element.value = value;
    });
  }

  /* ---------- PROFILE SECURITY ---------- */

  function openSecurityModal() {
    const modal = $("#security-modal");
    const password = $("#security-password");

    if (modal) modal.hidden = false;
    if (password) password.value = "";

    setTimeout(() => password?.focus(), 100);
  }

  function closeSecurityModal() {
    const modal = $("#security-modal");
    if (modal) modal.hidden = true;
  }

  async function verifyPassword() {
    const password = $("#security-password")?.value;

    if (!password) {
      alert("Please enter your account password.");
      return;
    }

    const button = $("#verify-password");

    if (button) {
      button.disabled = true;
      button.textContent = "Verifying...";
    }

    try {
      const { error } =
        await supabaseClient.auth.signInWithPassword({
          email: currentUser.email,
          password
        });

      if (error) throw error;

      isUnlocked = true;

      const locked = $("#profile-locked");
      const editor = $("#profile-editor");

      if (locked) locked.hidden = true;
      if (editor) editor.hidden = false;

      closeSecurityModal();

      clearTimeout(lockTimer);

      lockTimer = setTimeout(() => {
        lockProfile();
      }, 120000);

    } catch (error) {
      console.error("Verification error:", error);
      alert("Password verification failed: " + error.message);

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Unlock editing";
      }
    }
  }

  function lockProfile() {
    isUnlocked = false;

    const locked = $("#profile-locked");
    const editor = $("#profile-editor");

    if (locked) locked.hidden = false;
    if (editor) editor.hidden = true;
  }

  async function saveProfile() {
    if (!isUnlocked) {
      alert("Unlock your profile before saving.");
      return;
    }

    const updatedProfile = {
      id: currentUser.id,
      display_name: $("#edit-name")?.value.trim() || "",
      bio: $("#edit-bio")?.value.trim() || "",
      skills: $("#edit-skills")?.value.trim() || "",
      website: $("#edit-website")?.value.trim() || "",
      instagram: $("#edit-instagram")?.value.trim() || "",
      updated_at: new Date().toISOString()
    };

    const button = $("#save-profile");

    try {
      if (button) {
        button.disabled = true;
        button.textContent = "Saving...";
      }

      const { error } = await supabaseClient
        .from("profiles")
        .upsert(updatedProfile, { onConflict: "id" });

      if (error) throw error;

      profile = updatedProfile;
      updateProfileDisplay();

      alert("Your TAPFOLIO identity has been saved.");

      lockProfile();

    } catch (error) {
      console.error("Save profile error:", error);
      alert("Unable to save your profile: " + error.message);

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Save changes ↗";
      }
    }
  }

  /* ---------- NAVIGATION ---------- */

  function openTab(tabName) {
    const validTabs = [
      "overview",
      "identity",
      "ai",
      "sharing",
      "insights",
      "settings"
    ];

    if (!validTabs.includes(tabName)) return;

    $$("[data-panel]").forEach(panel => {
      const active = panel.dataset.panel === tabName;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });

    $$("[data-tab]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.tab === tabName
      );
    });

    const headings = {
      overview: "Overview",
      identity: "My Identity",
      ai: "AI Workspace",
      sharing: "Digital Sharing",
      insights: "Insights",
      settings: "Settings"
    };

    const heading = $("#page-heading");

    if (heading) {
      heading.textContent = headings[tabName];
    }

    history.replaceState(null, "", "#" + tabName);
  }

  /* ---------- PUBLIC PROFILE ---------- */

  function getPublicProfileURL() {
    return (
      window.location.origin +
      window.location.pathname.replace(/[^/]*$/, "") +
      "profile.html?id=" +
      encodeURIComponent(currentUser.id)
    );
  }

  function updatePublicLink() {
    const input = $("#public-profile-link");

    if (input) {
      input.value = getPublicProfileURL();
    }
  }

  async function publishProfile() {
    try {
      const publicProfile = {
        id: currentUser.id,
        display_name: profile.display_name || "",
        bio: profile.bio || "",
        skills: profile.skills || "",
        website: profile.website || "",
        instagram: profile.instagram || "",
        is_published: true,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabaseClient
        .from("public_profiles")
        .upsert(publicProfile, { onConflict: "id" });

      if (error) throw error;

      updatePublicLink();

      alert("Your public profile has been published.");

    } catch (error) {
      console.error("Publish error:", error);
      alert("Could not publish your profile: " + error.message);

      const toggle = $("#publish-toggle");
      if (toggle) toggle.checked = false;
    }
  }

  async function unpublishProfile() {
    try {
      const { error } = await supabaseClient
        .from("public_profiles")
        .update({
          is_published: false,
          updated_at: new Date().toISOString()
        })
        .eq("id", currentUser.id);

      if (error) throw error;

      alert("Your public profile is now unpublished.");

    } catch (error) {
      console.error("Unpublish error:", error);
      alert("Could not unpublish: " + error.message);

      const toggle = $("#publish-toggle");
      if (toggle) toggle.checked = true;
    }
  }

  async function loadPublishStatus() {
    const toggle = $("#publish-toggle");
    if (!toggle) return;

    try {
      const { data, error } = await supabaseClient
        .from("public_profiles")
        .select("is_published")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (error) throw error;

      toggle.checked = data?.is_published === true;

    } catch (error) {
      console.error("Publish status error:", error);
    }
  }

  /* ---------- QR CODE ---------- */

  function loadQRCodeLibrary() {
    return new Promise((resolve, reject) => {
      if (window.QRCode) {
        resolve();
        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

      script.onload = resolve;
      script.onerror = () => reject(
        new Error("QR library could not be loaded.")
      );

      document.head.appendChild(script);
    });
  }

  async function generateQR() {
    const container = $("#qr-code");

    if (!container) return;

    try {
      await loadQRCodeLibrary();

      container.innerHTML = "";

      new QRCode(container, {
        text: getPublicProfileURL(),
        width: 190,
        height: 190,
        colorDark: "#11111b",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });

    } catch (error) {
      console.error("QR error:", error);
      alert("Unable to generate QR code. Check your internet connection.");
    }
  }

  function downloadQR() {
    const container = $("#qr-code");
    const canvas = container?.querySelector("canvas");

    const image = container?.querySelector("img");

    let imageURL = "";

    if (canvas) {
      imageURL = canvas.toDataURL("image/png");
    } else if (image?.src) {
      imageURL = image.src;
    }

    if (!imageURL) {
      alert("Generate your QR code first.");
      return;
    }

    const link = document.createElement("a");
    link.href = imageURL;
    link.download = "tapfolio-qr.png";
    link.click();
  }

  /* ---------- VCARD ---------- */

  function downloadVCard() {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:" + (profile.display_name || "TAPFOLIO User"),
      "NOTE:" + (profile.bio || ""),
      "URL:" + (profile.website || getPublicProfileURL()),
      "END:VCARD"
    ].join("\n");

    const blob = new Blob(
      [vcard],
      { type: "text/vcard;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "tapfolio-contact.vcf";
    link.click();

    URL.revokeObjectURL(url);
  }

  /* ---------- COPY LINK ---------- */

  async function copyProfileLink() {
    const url = getPublicProfileURL();

    try {
      await navigator.clipboard.writeText(url);
      alert("Profile link copied.");

    } catch {
      const input = $("#public-profile-link");

      if (input) {
        input.select();
        document.execCommand("copy");
        alert("Profile link copied.");
      }
    }
  }

  /* ---------- AI WORKSPACE ---------- */

  async function runAI() {
    const prompt = $("#ai-prompt")?.value.trim();
    const output = $("#ai-output");
    const button = $("#ai-send");

    if (!prompt) {
      alert("Enter an idea or question first.");
      return;
    }

    if (output) {
      output.textContent =
        "This is the TAPFOLIO local demo. A secure AI connection has not been configured yet. Your prompt has not been sent to an AI service.";
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Demo complete";
    }

    setTimeout(() => {
      if (button) {
        button.disabled = false;
        button.textContent = "Generate response ✧";
      }
    }, 1000);
  }

  /* ---------- SIGN OUT ---------- */

  async function signOut() {
    if (!confirm("Are you sure you want to sign out of TAPFOLIO?")) {
      return;
    }

    try {
      const { error } = await supabaseClient.auth.signOut();

      if (error) throw error;

      window.location.href = "login.html";

    } catch (error) {
      console.error("Sign out error:", error);
      alert("Unable to sign out: " + error.message);
    }
  }

  /* ---------- EVENT LISTENERS ---------- */

  function setupEventListeners() {

    // Navigation and delegated actions.
    document.addEventListener("click", event => {
      const tabButton = event.target.closest("[data-tab]");

      if (tabButton) {
        event.preventDefault();
        openTab(tabButton.dataset.tab);
        return;
      }

      const actionButton = event.target.closest("[data-action]");

      if (!actionButton) return;

      event.preventDefault();

      const action = actionButton.dataset.action;

      switch (action) {
        case "unlock-profile":
          openSecurityModal();
          break;

        case "close-security":
          closeSecurityModal();
          break;

        case "verify-password":
          verifyPassword();
          break;

        case "save-profile":
          saveProfile();
          break;

        case "publish-profile":
          publishProfile();
          break;

        case "unpublish-profile":
          unpublishProfile();
          break;

        case "generate-qr":
          generateQR();
          break;

        case "download-qr":
          downloadQR();
          break;

        case "copy-link":
          copyProfileLink();
          break;

        case "download-vcard":
          downloadVCard();
          break;

        case "run-ai":
          runAI();
          break;

        case "sign-out":
          signOut();
          break;
      }
    });

    // Security modal.
    $("#verify-password")?.addEventListener(
      "click",
      verifyPassword
    );

    $("#security-password")?.addEventListener("keydown", event => {
      if (event.key === "Enter") verifyPassword();
    });

    // Profile saving.
    $("#save-profile")?.addEventListener(
      "click",
      saveProfile
    );

    // QR.
    $("#generate-qr")?.addEventListener(
      "click",
      generateQR
    );

    $("#download-qr")?.addEventListener(
      "click",
      downloadQR
    );

    // Contact card.
    $("#download-vcard")?.addEventListener(
      "click",
      downloadVCard
    );

    // Sharing.
    $("#copy-profile-link")?.addEventListener(
      "click",
      copyProfileLink
    );

    $("#publish-toggle")?.addEventListener("change", event => {
      if (event.target.checked) {
        publishProfile();
      } else {
        unpublishProfile();
      }
    });

    // AI.
    $("#ai-send")?.addEventListener("click", runAI);

    // Sign out.
    $$("#sign-out").forEach(button => {
      button.addEventListener("click", signOut);
    });
  }

  /* ---------- INITIALISE ---------- */

  async function init() {
    console.log("TAPFOLIO initialising...");

    const authenticated = await checkAuthentication();

    if (!authenticated) return;

    setupTimezone();
    setupAppearance();
    startClock();

    setupEventListeners();

    applyAppearance();

    await loadProfile();

    updatePublicLink();
    await loadPublishStatus();

    const initialTab = window.location.hash
      .replace("#", "");

    const validTabs = [
      "overview",
      "identity",
      "ai",
      "sharing",
      "insights",
      "settings"
    ];

    openTab(
      validTabs.includes(initialTab)
        ? initialTab
        : "overview"
    );

    console.log("TAPFOLIO dashboard ready.");
  }

  // Wait until the HTML is available.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
(()=> {
  const clock =document.getElementById("tap-liquid-time");
  if(!clock)return;
  function updateLiquidclock(){
    const timezone= localStorage.getItem("tapfolio_timezone")||
    "ASIA/Kuala_Lumpur";
  try{
    clock.textContent=new
    Intl.DateTimeFormat("en-MY",{timezone,hour:"2digit",minute:"2digit",hour12:false}).format(new Date());}catch (error){
clock.textcontent =newDate().tolocateTimeString([],{hour:"2digit",minute:"2digit"

});

  }
  }
}
updateLiquidClock();
setInterval(updateLiquidClock,1000);
)();
 