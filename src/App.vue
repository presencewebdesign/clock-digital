<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const digitalTime = ref("Time unavailable");
const hourRotation = ref(0);
const minuteRotation = ref(0);
const secondRotation = ref(0);
const isWideLayout = ref(false);

let animationFrameId = null;
let timeoutId = null;
let layoutMediaQuery = null;
let motionMediaQuery = null;

function setHandsToTwelve() {
  hourRotation.value = 0;
  minuteRotation.value = 0;
  secondRotation.value = 0;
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

    const handMilliseconds = motionMediaQuery?.matches ? 0 : milliseconds;

    secondRotation.value = 6 * (seconds + handMilliseconds / 1000);
    minuteRotation.value = 6 * (minutes + seconds / 60 + handMilliseconds / 60000);
    hourRotation.value = 30 * (
      hours % 12 +
      minutes / 60 +
      seconds / 3600 +
      handMilliseconds / 3600000
    );

    digitalTime.value = [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(seconds).padStart(2, "0")
    ].join(":");
  } catch {
    setHandsToTwelve();
    digitalTime.value = "Time unavailable";
  }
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

function updateClock() {
  animationFrameId = null;
  timeoutId = null;

  if (document.hidden) {
    return;
  }

  renderClock();
  requestNextUpdate();
}

function requestNextUpdate() {
  if (document.hidden || animationFrameId !== null || timeoutId !== null) {
    return;
  }

  if (motionMediaQuery?.matches) {
    const millisecondsUntilNextSecond = 1000 - (Date.now() % 1000);
    timeoutId = window.setTimeout(updateClock, millisecondsUntilNextSecond);
    return;
  }

  animationFrameId = window.requestAnimationFrame(updateClock);
}

function handleVisibilityChange() {
  if (document.hidden) {
    stopScheduledUpdate();
    return;
  }

  renderClock();
  requestNextUpdate();
}

function handleMotionPreferenceChange() {
  stopScheduledUpdate();

  if (!document.hidden) {
    renderClock();
    requestNextUpdate();
  }
}

function updateLayoutLabel(event) {
  isWideLayout.value = event.matches;
}

onMounted(() => {
  layoutMediaQuery = window.matchMedia("(min-width: 900px)");
  motionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  isWideLayout.value = layoutMediaQuery.matches;
  layoutMediaQuery.addEventListener("change", updateLayoutLabel);
  motionMediaQuery.addEventListener("change", handleMotionPreferenceChange);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  renderClock();
  requestNextUpdate();
});

onBeforeUnmount(() => {
  stopScheduledUpdate();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  layoutMediaQuery?.removeEventListener("change", updateLayoutLabel);
  motionMediaQuery?.removeEventListener("change", handleMotionPreferenceChange);
});
</script>

<template>
  <div class="app-shell">
    <header class="page-header">
      <h1>Clock Watch</h1>
    </header>

    <main
      class="clock-layout"
      :aria-label="isWideLayout ? 'Side-by-side clock layout' : 'Stacked clock layout'"
    >
      <div
        class="dial"
        role="img"
        aria-label="Analogue clock with numbers 1 through 12"
      >
        <span class="numeral numeral-1">1</span>
        <span class="numeral numeral-2">2</span>
        <span class="numeral numeral-3">3</span>
        <span class="numeral numeral-4">4</span>
        <span class="numeral numeral-5">5</span>
        <span class="numeral numeral-6">6</span>
        <span class="numeral numeral-7">7</span>
        <span class="numeral numeral-8">8</span>
        <span class="numeral numeral-9">9</span>
        <span class="numeral numeral-10">10</span>
        <span class="numeral numeral-11">11</span>
        <span class="numeral numeral-12">12</span>

        <span
          class="hand hand-hour"
          aria-hidden="true"
          :style="{ '--rotation': `${hourRotation}deg` }"
        ></span>
        <span
          class="hand hand-minute"
          aria-hidden="true"
          :style="{ '--rotation': `${minuteRotation}deg` }"
        ></span>
        <span
          class="hand hand-second"
          aria-hidden="true"
          :style="{ '--rotation': `${secondRotation}deg` }"
        ></span>
        <span class="pivot" aria-hidden="true"></span>
      </div>

      <section class="digital-clock" aria-label="Digital clock">
        <p class="local-time-label">Your local time</p>
        <time
          class="digital-time"
          role="timer"
          aria-label="Digital time, 24-hour HH:MM:SS"
          aria-live="off"
        >{{ digitalTime }}</time>
      </section>
    </main>
  </div>
</template>