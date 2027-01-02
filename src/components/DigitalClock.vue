<script setup>
defineProps({
  digitalTime: {
    type: String,
    required: true
  },
  dateLabel: {
    type: String,
    required: true
  },
  timeZone: {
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
      aria-label="Digital time"
      aria-live="off"
    >{{ digitalTime }}</time>
    <div class="date-details">
      <p class="date-label">{{ dateLabel }}</p>
      <p class="timezone-label">{{ timeZone }}</p>
    </div>
    <slot name="controls"></slot>
  </section>
</template>