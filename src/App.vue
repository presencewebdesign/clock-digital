<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import AnalogClock from "./components/AnalogClock.vue";
import DigitalClock from "./components/DigitalClock.vue";
import { useLocalClock } from "./composables/useLocalClock.js";

const {
  digitalTime,
  hourRotation,
  minuteRotation,
  secondRotation
} = useLocalClock();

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
  <div class="app-shell">
    <header class="page-header">
      <h1>Clock Watch</h1>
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
      <DigitalClock :digital-time="digitalTime" />
    </main>
  </div>
</template>