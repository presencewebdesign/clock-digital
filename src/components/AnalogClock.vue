<script setup>
defineProps({
  hourAngle: {
    type: Number,
    required: true
  },
  minuteAngle: {
    type: Number,
    required: true
  },
  secondAngle: {
    type: Number,
    required: true
  }
});
</script>

<template>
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
      :style="{ '--rotation': `${hourAngle}deg` }"
    ></span>
    <span
      class="hand hand-minute"
      aria-hidden="true"
      :style="{ '--rotation': `${minuteAngle}deg` }"
    ></span>
    <span
      class="hand hand-second"
      aria-hidden="true"
      :style="{ '--rotation': `${secondAngle}deg` }"
    ></span>
    <span class="pivot" aria-hidden="true"></span>
  </div>
</template>