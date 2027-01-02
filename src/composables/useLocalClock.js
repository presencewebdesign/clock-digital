import { onBeforeUnmount, onMounted, ref } from "vue";

export function useLocalClock() {
  const currentTime = ref(null);
  const digitalTime = ref("Time unavailable");
  const hourRotation = ref(0);
  const minuteRotation = ref(0);
  const secondRotation = ref(0);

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
      digitalTime.value = [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0")
      ].join(":");
    } catch {
      currentTime.value = null;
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
    digitalTime,
    hourRotation,
    minuteRotation,
    secondRotation
  };
}