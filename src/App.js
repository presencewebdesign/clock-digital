import { defineComponent, h, onBeforeUnmount, onMounted, ref } from "vue";
import AnalogClock from "./components/AnalogClock.vue";
import DigitalClock from "./components/DigitalClock.vue";
import { useLocalClock } from "./composables/useLocalClock.js";

export default defineComponent({
  name: "ClockWatchApp",
  setup() {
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

    function setTimeFormat(format) {
      timeFormat.value = format;
    }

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

    return () => h("div", {
      class: ["app-shell", { "theme-dark": isDarkTheme.value }]
    }, [
      h("header", { class: "page-header" }, [
        h("h1", "Clock Watch"),
        h("button", {
          class: "theme-toggle",
          type: "button",
          "aria-label": isDarkTheme.value ? "Use light theme" : "Use dark theme",
          onClick: () => {
            isDarkTheme.value = !isDarkTheme.value;
          }
        }, isDarkTheme.value ? "Use light theme" : "Use dark theme")
      ]),
      h("main", {
        class: "clock-layout",
        "aria-label": isWideLayout.value
          ? "Side-by-side clock layout"
          : "Stacked clock layout"
      }, [
        h(AnalogClock, {
          hourAngle: hourRotation.value,
          minuteAngle: minuteRotation.value,
          secondAngle: secondRotation.value
        }),
        h(DigitalClock, {
          digitalTime: digitalTime.value,
          dateLabel: dateLabel.value,
          timeZone
        }, {
          controls: () => h("fieldset", { class: "format-control" }, [
            h("legend", "Time format"),
            h("div", { class: "format-options" }, [
              h("button", {
                type: "button",
                "aria-pressed": timeFormat.value === "12-hour" ? "true" : "false",
                onClick: () => setTimeFormat("12-hour")
              }, "12-hour"),
              h("button", {
                type: "button",
                "aria-pressed": timeFormat.value === "24-hour" ? "true" : "false",
                onClick: () => setTimeFormat("24-hour")
              }, "24-hour")
            ])
          ])
        })
      ])
    ]);
  }
});