const digitalTime = document.querySelector("#digital-time");
const clockLayout = document.querySelector("#clock-layout");
const clockDial = document.querySelector(".dial");
const digitalClock = document.querySelector(".digital-clock");
const hourHand = document.querySelector(".hand-hour");
const minuteHand = document.querySelector(".hand-minute");
const secondHand = document.querySelector(".hand-second");
const wideLayout = window.matchMedia("(min-width: 632px)");

let animationFrameId = null;
let pageEnded = false;

function updateLayoutLabel() {
  const dialSize = wideLayout.matches
    ? 400
    : Math.min(300, Math.max(0, window.innerWidth - 40));

  clockLayout.setAttribute(
    "aria-label",
    wideLayout.matches ? "Side-by-side clock layout" : "Stacked clock layout"
  );
  clockDial.setAttribute("aria-label", `Analogue clock, ${dialSize} pixel dial`);
  digitalClock.setAttribute(
    "aria-label",
    wideLayout.matches ? "Digital clock to the right of the dial" : "Digital clock below the dial"
  );
}

function setHandsToTwelve() {
  hourHand.style.setProperty("--rotation", "0deg");
  minuteHand.style.setProperty("--rotation", "0deg");
  secondHand.style.setProperty("--rotation", "0deg");
}

function setDigitalTime(value) {
  if (digitalTime.textContent !== value) {
    digitalTime.textContent = value;
  }
}

function renderClock() {
  try {
    const now = new Date();
    const timestamp = now.getTime();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const milliseconds = now.getMilliseconds();

    if (
      !Number.isFinite(timestamp) ||
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      !Number.isInteger(seconds) ||
      !Number.isInteger(milliseconds) ||
      hours < 0 || hours > 23 ||
      minutes < 0 || minutes > 59 ||
      seconds < 0 || seconds > 59 ||
      milliseconds < 0 || milliseconds > 999
    ) {
      throw new RangeError("Invalid local time");
    }

    const secondAngle = 6 * (seconds + milliseconds / 1000);
    const minuteAngle = 6 * (minutes + seconds / 60 + milliseconds / 60000);
    const hourAngle = 30 * (
      hours % 12 +
      minutes / 60 +
      seconds / 3600 +
      milliseconds / 3600000
    );

    hourHand.style.setProperty("--rotation", `${hourAngle}deg`);
    minuteHand.style.setProperty("--rotation", `${minuteAngle}deg`);
    secondHand.style.setProperty("--rotation", `${secondAngle}deg`);

    const formattedTime = [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(seconds).padStart(2, "0")
    ].join(":");

    setDigitalTime(formattedTime);
  } catch {
    setHandsToTwelve();
    setDigitalTime("Time unavailable");
  }
}

function scheduleNextFrame() {
  if (animationFrameId === null && !document.hidden && !pageEnded) {
    animationFrameId = window.requestAnimationFrame(updateClockFrame);
  }
}

function updateClockFrame() {
  animationFrameId = null;

  if (document.hidden || pageEnded) {
    return;
  }

  renderClock();
  scheduleNextFrame();
}

function refreshVisibleClock() {
  if (document.hidden || pageEnded) {
    return;
  }

  renderClock();
  scheduleNextFrame();
}

function stopAnimationLoop() {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    stopAnimationLoop();
    return;
  }

  refreshVisibleClock();
}

function handlePageHide() {
  pageEnded = true;
  stopAnimationLoop();
}

function handlePageShow() {
  pageEnded = false;
  refreshVisibleClock();
}

updateLayoutLabel();
wideLayout.addEventListener("change", updateLayoutLabel);
document.addEventListener("visibilitychange", handleVisibilityChange);
window.addEventListener("pagehide", handlePageHide);
window.addEventListener("pageshow", handlePageShow);
refreshVisibleClock();