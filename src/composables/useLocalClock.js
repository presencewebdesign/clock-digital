import { computed, onBeforeUnmount, onMounted, ref } from "vue";

function getLocalTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Local time zone";
  } catch {
    return "Local time zone";
  }
}

function formatLocalDate(date) {
  if (!date) {
    return "Date unavailable";
  }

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

export function useLocalClock() {
  const currentTime = ref(null);
  const timeFormat = ref("24-hour");
  const hourRotation = ref(0);
  const minuteRotation = ref(0);
  const secondRotation = ref(0);
  const timeZone = getLocalTimeZone();

  const digitalTime = computed(() => {
    if (!currentTime.value) {
      return "Time unavailable";
    }

    const hours = currentTime.value.getHours();
    const minutes = String(currentTime.value.getMinutes()).padStart(2, "0");
    const seconds = String(currentTime.value.getSeconds()).padStart(2, "0");

    if (timeFormat.value === "12-hour") {
      const displayHour = hours % 12 || 12;
      const period = hours < 12 ? "AM" : "PM";
      return `${displayHour}:${minutes}:${seconds} ${period}`;
    }

    return `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
  });

  const dateLabel = computed(() => formatLocalDate(currentTime.value));

  let animationFrameId = null;
  let timeoutId = null;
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

      currentTime.value = now;
      secondRotation.value = 6 * (seconds + handMilliseconds / 1000);
      minuteRotation.value = 6 * (minutes + seconds / 60 + handMilliseconds / 60000);
      hourRotation.value = 30 * (
        hours % 12 +
        minutes / 60 +
        seconds / 3600 +
        handMilliseconds / 3600000
      );
    } catch {
      currentTime.value = null;
      setHandsToTwelve();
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

  function updateClock() {
    animationFrameId = null;
    timeoutId = null;

    if (document.hidden) {
      return;
    }

    renderClock();
    requestNextUpdate();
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

  onMounted(() => {
    motionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionMediaQuery.addEventListener("change", handleMotionPreferenceChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!document.hidden) {
      renderClock();
      requestNextUpdate();
    }
  });

  onBeforeUnmount(() => {
    stopScheduledUpdate();
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    motionMediaQuery?.removeEventListener("change", handleMotionPreferenceChange);
  });

  return {
    currentTime,
    dateLabel,
    digitalTime,
    hourRotation,
    minuteRotation,
    secondRotation,
    timeFormat,
    timeZone
  };
}