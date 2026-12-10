
/* ==========================================
   TAPFOLIO — COMPLETE CONFIG.JS
   Supabase + Live Clock + Timezone
========================================== */


/* 1. SUPABASE CONFIGURATION */

const SUPABASE_URL =
  "https://mwexintdbrwwudjphfbs.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_mrAtvNyyvx_IS0JZL-tuIA_s6BzlMxV";


/* 2. CONNECT TO SUPABASE */

if (!window.supabase) {
  console.error("Supabase library not loaded.");
} else {
  window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  console.log("TAPFOLIO: Supabase connected.");
}


/* 3. TAPFOLIO CLOCK SETTINGS */

window.TAPFOLIO_CLOCK = {

  defaultTimezone: "Asia/Kuala_Lumpur",

  getTimezone() {
    return localStorage.getItem("tapfolio_timezone")
      || this.defaultTimezone;
  },

  setTimezone(timezone) {
    try {
      new Intl.DateTimeFormat("en", {
        timeZone: timezone
      });

      localStorage.setItem("tapfolio_timezone", timezone);

      window.dispatchEvent(
        new Event("tapfolio-timezone-changed")
      );

      return true;

    } catch (error) {
      console.error("Timezone error:", error);
      return false;
    }
  },

  getTime() {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: this.getTimezone(),
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());
  },

  getDate() {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: this.getTimezone(),
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  },

  getTimezoneLabel() {
    return this.getTimezone().replaceAll("_", " ");
  }

};


/* 4. LIVE CLOCK ENGINE */

window.startTapfolioClock = function () {

  if (window.tapfolioClockInterval) {
    clearInterval(window.tapfolioClockInterval);
  }

  function updateClock() {

    const clock = window.TAPFOLIO_CLOCK;

    const time = clock.getTime();
    const date = clock.getDate();
    const timezone = clock.getTimezoneLabel();

    const timeElements = [
      "#live-clock",
      "#live-clock-card"
    ];

    const dateElements = [
      "#live-date",
      "#live-date-card"
    ];

    const timezoneElements = [
      "#timezone-label",
      "#timezone-label-card"
    ];

    timeElements.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        element.textContent = time;
      });
    });

    dateElements.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        element.textContent = date;
      });
    });

    timezoneElements.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        element.textContent = timezone;
      });
    });

  }

  updateClock();

  window.tapfolioClockInterval =
    setInterval(updateClock, 1000);

};


/* 5. AUTOMATIC CLOCK INITIALISATION */

document.addEventListener("DOMContentLoaded", () => {

  window.startTapfolioClock();

  const timezoneSelect =
    document.getElementById("settings-timezone");

  if (timezoneSelect) {

    timezoneSelect.value =
      window.TAPFOLIO_CLOCK.getTimezone();

    timezoneSelect.addEventListener("change", () => {

      const success =
        window.TAPFOLIO_CLOCK.setTimezone(
          timezoneSelect.value
        );

      if (success) {
        window.startTapfolioClock();
      }

    });

  }

});


/* 6. RESTART CLOCK WHEN TIMEZONE CHANGES */

window.addEventListener(
  "tapfolio-timezone-changed",
  () => {
    window.startTapfolioClock();
  }
);


/* 7. AVAILABLE TIMEZONES */

window.TAPFOLIO_TIMEZONES = [
  { label: "Malaysia", value: "Asia/Kuala_Lumpur" },
  { label: "Singapore", value: "Asia/Singapore" },
  { label: "Thailand", value: "Asia/Bangkok" },
  { label: "Indonesia — Jakarta", value: "Asia/Jakarta" },
  { label: "India", value: "Asia/Kolkata" },
  { label: "Japan", value: "Asia/Tokyo" },
  { label: "South Korea", value: "Asia/Seoul" },
  { label: "United Kingdom", value: "Europe/London" },
  { label: "United States — New York", value: "America/New_York" },
  { label: "United States — Los Angeles", value: "America/Los_Angeles" },
  { label: "UTC", value: "UTC" }
];

console.log("TAPFOLIO configuration loaded.");
