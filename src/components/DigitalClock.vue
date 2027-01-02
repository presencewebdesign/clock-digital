<script setup>
defineProps({
  digitalTime: {
    type: String,
    required: true
  }
});
</script>

<template>
  <section class="digital-clock" aria-label="Digital clock">
    <p class="local-time-label">Your local time</p>
    <time
      class="digital-time"
      role="timer"
      aria-label="Digital time, 24-hour HH:MM:SS"
      aria-live="off"
    >{{ digitalTime }}</time>
  </section>
</template>