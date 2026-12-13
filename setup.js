
(() => {
  const $ = (selector) => document.querySelector(selector);

  const steps = [...document.querySelectorAll(".step")];

  const titles = [
    ["WELCOME TO YOUR SPACE", "Make it yours.", "A few little details. One very personal digital identity."],
    ["REGIONAL SETTINGS", "Right on your time.", "We'll use your local timezone for dates and scheduling."],
    ["YOUR VISUAL WORLD", "Set the mood.", "Choose the atmosphere that feels like your space."],
    ["YOUR WORKSPACE", "Make it useful.", "Choose your starting preferences."],
    ["ALL SET", "Your space is ready.", "Let's step inside."]
  ];

  let index = 0;
  let theme = "dark";

  const timezoneSelect = $("#timezone");

  // Detect the timezone directly from Safari/iPadOS.
  function loadTimezones() {
    const detected =
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "Asia/Kuala_Lumpur";

    $("#detected-timezone").textContent =
      "Detected from this device: " + detected;

    let zones = [];

    try {
      zones = Intl.supportedValuesOf("timeZone");
    } catch (error) {
      zones = [
        "Asia/Kuala_Lumpur",
        "Asia/Singapore",
        "Asia/Bangkok",
        "Asia/Jakarta",
        "Asia/Kolkata",
        "Asia/Tokyo",
        "Europe/London",
        "America/New_York",
        "Australia/Sydney",
        "UTC"
      ];
    }

    if (!zones.includes(detected)) {
      zones.unshift(detected);
    }

    timezoneSelect.innerHTML = "";

    zones.forEach((zone) => {
      const option = document.createElement("option");
      option.value = zone;
      option.textContent = zone.replaceAll("_", " ");
      timezoneSelect.appendChild(option);
    });

    timezoneSelect.value = detected;
  }

  function render() {
    steps.forEach((step, i) => {
      step.classList.toggle("active", i === index);
    });

    $("#eyebrow").textContent = titles[index][0];
    $("#step-title").textContent = titles[index][1];
    $("#step-sub").textContent = titles[index][2];

    $("#step-count").textContent =
      String(index + 1).padStart(2, "0") + " / 05";

    $("#progress-bar").style.width = ((index + 1) * 20) + "%";

    $("#back").hidden = index === 0;

    $("#next").innerHTML =
      index === 4
        ? "Enter TAPFOLIO <span>↗</span>"
        : "Continue <span>↗</span>";

    if (index === 4) {
      showSummary();
    }
  }

  function showSummary() {
    $("#summary").textContent =
      "Timezone: " + timezoneSelect.value +
      " | Appearance: " + theme +
      " | AI: " + $("#ai-provider").value +
      " | Sharing: " + $("#sharing").value;
  }

  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => {
      theme = button.dataset.theme;

      document.querySelectorAll("[data-theme]").forEach((item) => {
        item.classList.toggle("selected", item === button);
      });
    });
  });

  $("#back").addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });

  $("#next").addEventListener("click", async () => {
    $("#status").textContent = "";

    if (index === 0 && !$("#display-name").value.trim()) {
      $("#status").textContent = "Please enter your display name.";
      $("#display-name").focus();
      return;
    }

    if (index < 4) {
      index++;
      render();
      return;
    }

    const settings = {
      display_name: $("#display-name").value.trim(),
      bio: $("#bio").value.trim(),
      timezone: timezoneSelect.value,
      language: $("#language").value,
      theme,
      ai_provider: $("#ai-provider").value,
      sharing: $("#sharing").value,
      setup_completed: true
    };

    // Save preferences locally first.
    localStorage.setItem(
      "tapfolio_settings",
      JSON.stringify(settings)
    );

    localStorage.setItem(
      "tapfolio_setup_completed",
      "true"
    );

    const button = $("#next");
    button.disabled = true;
    button.textContent = "Saving…";

    try {
      const client = window.supabaseClient;

      if (client) {
        const { data: { session } } =
          await client.auth.getSession();

        if (session?.user) {
          const { error } = await client
            .from("profiles")
            .upsert({
              id: session.user.id,
              display_name: settings.display_name,
              bio: settings.bio,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;

          await client.auth.updateUser({
            data: { setup_completed: true }
          });
        }
      }

      location.href = "intro.html";

    } catch (error) {
      console.error(error);

      $("#status").textContent =
        "Account save failed: " + error.message +
        ". Your preferences are saved on this device.";

      button.disabled = false;
      button.innerHTML = "Enter TAPFOLIO ↗";
    }
  });

  loadTimezones();
  render();
})();
