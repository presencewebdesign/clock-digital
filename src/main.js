const app = document.querySelector("#app");
const layoutMediaQuery = window.matchMedia("(min-width: 632px)");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const numerals = Array.from({ length: 12 }, (_, index) => {
  const number = index + 1;
  return `<span class="numeral numeral-${number}">${number}</span>`;
}).join("");

app.innerHTML = `
  <div class="app-shell">
    <header class="page-header">
      <h1>Clock Watch</h1>
      <button class="theme-toggle" type="button" aria-label="Use dark theme">Use dark theme</button>
    </header>

    <main class="clock-layout" aria-label="Stacked clock layout">
      <div class="dial" role="img" aria-label="Analogue clock, 300 pixel dial">
        ${numerals}
        <span class="hand hand-hour" aria-hidden="true"></span>
        <span class="hand hand-minute" aria-hidden="true"></span>
        <span class="hand hand-second" aria-hidden="true"></span>
        <span class="pivot" aria-hidden="true"></span>
      </div>

      <section class="digital-clock" aria-label="Digital clock below the dial">
        <p class="local-time-label">Your local time</p>
        <time class="digital-time" role="timer" aria-label="Digital time, 24-hour HH:MM:SS" aria-live="off"></time>
        <div class="date-details">
          <p class="date-label"></p>
          <p class="timezone-label"></p>
        </div>
        <fieldset class="format-control">
          <legend>Time format</legend>
          <div class="format-options">
            <button type="button" aria-pressed="false">12-hour</button>
            <button type="button" aria-pressed="true">24-hour</button>
          </div>
        </fieldset>
      </section>
    </main>
  </div>
`;

const shell = app.querySelector(".app-shell");
const main = app.querySelector(".clock-layout");
const dial = app.querySelector(".dial");
const digitalClock = app.querySelector(".digital-clock");
const digitalTime = app.querySelector(".digital-time");
const dateLabel = app.querySelector(".date-label");
const timezoneLabel = app.querySelector(".timezone-label");
const themeToggle = app.querySelector(".theme-toggle");
const formatButtons = [...app.querySelectorAll(".format-options button")];
const hourHand = app.querySelector(".hand-hour");
const minuteHand = app.querySelector(".hand-minute");
const secondHand = app.querySelector(".hand-second");

let timeFormat = "24-hour";
let isDarkTheme = false;
let animationFrameId = null;
let timeoutId = null;

function formatLocalDate(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric"
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

    if (!values.weekday || !values.month || !values.day) {
      return "Date unavailable";
    }

    return `${values.weekday}, ${values.month} ${values.day}`;
  } catch {
    return "Date unavailable";
  }
}

function formatDigitalTime(date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  if (timeFormat === "12-hour") {
    const displayHour = hours % 12 || 12;
    const period = hours < 12 ? "AM" : "PM";
    return `${displayHour}:${minutes}:${seconds} ${period}`;
  }

  return `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
}

function updateLayoutLabels() {
  if (layoutMediaQuery.matches) {
    main.setAttribute("aria-label", "Side-by-side clock layout");
    digitalClock.setAttribute("aria-label", "Digital clock to the right of the dial");
    dial.setAttribute("aria-label", "Analogue clock, 400 pixel dial");
  } else {
    main.setAttribute("aria-label", "Stacked clock layout");
    digitalClock.setAttribute("aria-label", "Digital clock below the dial");
    dial.setAttribute("aria-label", "Analogue clock, 300 pixel dial");
  }
}

function updateClock() {
  const now = new Date();
  const formattedTime = formatDigitalTime(now);
  const formatDescription = timeFormat === "12-hour"
    ? "Digital time, 12-hour h:mm:ss AM/PM"
    : "Digital time, 24-hour HH:MM:SS";

  if (digitalTime.textContent !== formattedTime) {
    digitalTime.textContent = formattedTime;
  }

  digitalTime.setAttribute("aria-label", formatDescription);
  digitalTime.dateTime = now.toISOString();
  dateLabel.textContent = formatLocalDate(now);

  try {
    timezoneLabel.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local time zone";
  } catch {
    timezoneLabel.textContent = "Local time zone";
  }

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const milliseconds = reducedMotionQuery.matches ? 0 : now.getMilliseconds();

  secondHand.style.setProperty("--rotation", `${6 * (seconds + milliseconds / 1000)}deg`);
  minuteHand.style.setProperty("--rotation", `${6 * (minutes + seconds / 60 + milliseconds / 60000)}deg`);
  hourHand.style.setProperty(
    "--rotation",
    `${30 * (hours % 12 + minutes / 60 + seconds / 3600 + milliseconds / 3600000)}deg`
  );

  scheduleNextUpdate();
}

function stopScheduledUpdate() {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (timeoutId !== null) {
    window.clearTimeout(timeoutId);
    timeoutId = null;
  }
}

function scheduleNextUpdate() {
  if (document.hidden || animationFrameId !== null || timeoutId !== null) {
    return;
  }

  if (reducedMotionQuery.matches) {
    timeoutId = window.setTimeout(() => {
      timeoutId = null;
      updateClock();
    }, 1000 - (Date.now() % 1000));
    return;
  }

  animationFrameId = window.requestAnimationFrame(() => {
    animationFrameId = null;
    updateClock();
  });
}

function setTimeFormat(format) {
  if (format !== "12-hour" && format !== "24-hour") {
    return;
  }

  timeFormat = format;
  formatButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", (index === 0 ? format === "12-hour" : format === "24-hour") ? "true" : "false");
  });
  updateClock();
}

formatButtons[0].addEventListener("click", () => setTimeFormat("12-hour"));
formatButtons[1].addEventListener("click", () => setTimeFormat("24-hour"));

themeToggle.addEventListener("click", () => {
  isDarkTheme = !isDarkTheme;
  shell.classList.toggle("theme-dark", isDarkTheme);
  themeToggle.textContent = isDarkTheme ? "Use light theme" : "Use dark theme";
  themeToggle.setAttribute("aria-label", themeToggle.textContent);
});

layoutMediaQuery.addEventListener("change", updateLayoutLabels);
reducedMotionQuery.addEventListener("change", () => {
  stopScheduledUpdate();
  updateClock();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopScheduledUpdate();
    return;
  }

  updateClock();
});

updateLayoutLabels();
updateClock();