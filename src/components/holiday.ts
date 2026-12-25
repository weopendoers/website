// Use local midnights. This greeting is for one season only.
export function connectGreeting(
  show: (season: "holiday" | "new-year" | null) => void,
) {
  const start = new Date(2026, 11, 24).getTime();
  const newYear = new Date(2027, 0, 1).getTime();
  const end = new Date(2027, 0, 4).getTime();
  let timer: number | undefined;

  function refresh() {
    window.clearTimeout(timer);
    const now = Date.now();
    show(
      now < start || now >= end ? null : now < newYear ? "holiday" : "new-year",
    );
    if (now >= end) return;

    const next = now < start ? start : now < newYear ? newYear : end;
    // Bound the delay even for devices with an incorrect clock.
    timer = window.setTimeout(refresh, Math.min(next - now, 86400000));
  }

  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
}
