<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import AnalogClock from "./components/AnalogClock.vue";
import DigitalClock from "./components/DigitalClock.vue";
import { useLocalClock } from "./composables/useLocalClock.js";

const {
  dateLabel,
  digitalTime,
  hourRotation,
  minuteRotation,
  secondRotation,
  timeFormat,
  timeZone
} = useLocalClock();

const isDarkTheme = ref(false);
const isWideLayout = ref(false);
let layoutMediaQuery = null;

function updateLayoutLabel(event) {
  isWideLayout.value = event.matches;
}

onMounted(() => {
  layoutMediaQuery = window.matchMedia("(min-width: 900px)");
  isWideLayout.value = layoutMediaQuery.matches;
  layoutMediaQuery.addEventListener("change", updateLayoutLabel);
});

onBeforeUnmount(() => {
  layoutMediaQuery?.removeEventListener("change", updateLayoutLabel);
});
</script>

<template>
  <div class="app-shell" :class="{ 'theme-dark': isDarkTheme }">
    <header class="page-header">
      <h1>Clock Watch</h1>
      <button
        class="theme-toggle"
        type="button"
        :aria-label="isDarkTheme ? 'Use light theme' : 'Use dark theme'"
        @click="isDarkTheme = !isDarkTheme"
      >{{ isDarkTheme ? "Use light theme" : "Use dark theme" }}</button>
    </header>

    <main
      class="clock-layout"
      :aria-label="isWideLayout ? 'Side-by-side clock layout' : 'Stacked clock layout'"
    >
      <AnalogClock
        :hour-angle="hourRotation"
        :minute-angle="minuteRotation"
        :second-angle="secondRotation"
      />
      <DigitalClock
        :digital-time="digitalTime"
        :date-label="dateLabel"
        :time-zone="timeZone"
      >
        <template #controls>
          <fieldset class="format-control">
            <legend>Time format</legend>
            <div class="format-options">
              <button
                type="button"
                :aria-pressed="timeFormat === '12-hour' ? 'true' : 'false'"
                @click="timeFormat = '12-hour'"
              >12-hour</button>
              <button
                type="button"
                :aria-pressed="timeFormat === '24-hour' ? 'true' : 'false'"
                @click="timeFormat = '24-hour'"
              >24-hour</button>
            </div>
          </fieldset>
        </template>
      </DigitalClock>
    </main>
  </div>
</template>