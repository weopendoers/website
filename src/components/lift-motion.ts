interface Point {
  x: number;
  y: number;
}
export interface LiftFrame {
  angle: number;
  intro: number;
  signal: number;
  pointer: Point & { strength: number };
  hits: (Point & { age: number })[];
}

const rest = { x: 0.5, y: 0.5, strength: 0 };
const duration = 2.25;

export function connectLift(
  word: HTMLButtonElement,
  button: HTMLButtonElement,
  draw: (state: LiftFrame) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let entrance = reduced.matches ? -Infinity : start;
  // Let the first row rise before the highlight travels from the word to the mark.
  let signalStart = entrance + 250;
  let frame = 0,
    last = start;
  let visible = true;
  let angle = 0;
  let moving = false;
  const pointer = { ...rest };
  let target = rest;
  let hits: (Point & { start: number })[] = [];

  function request() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function paint() {
    frame = 0;
    const now = performance.now();
    const intro = (now - entrance) / 1000;
    const signal = (now - signalStart) / 1000;
    // Draw the quiet loop at about 30 fps. Keep interactions at full speed.
    if (
      !reduced.matches &&
      visible &&
      signal >= duration &&
      !hits.length &&
      !moving &&
      now - last < 30
    ) {
      request();
      return;
    }
    const elapsed = Math.min(now - last, 50);
    const blend = 1 - Math.exp(-elapsed / 85);
    last = now;
    moving = false;
    for (const key of ["x", "y", "strength"] as const) {
      pointer[key] += (target[key] - pointer[key]) * blend;
      if (Math.abs(target[key] - pointer[key]) < 0.001)
        pointer[key] = target[key];
      else moving = true;
    }
    hits = hits.filter((hit) => now - hit.start < 2500);
    const lit = signal >= 0 && signal < duration;
    word.classList.toggle("lit", lit);
    if (lit) {
      word.style.setProperty(
        "--shine",
        100 * (1 - Math.min(1, signal / 0.82)) + "%",
      );
      word.style.setProperty("--trace", String(Math.min(1, signal / 0.54)));
    }
    if (visible) {
      // All ambient motion shares one phase, independent of the headline.
      if (!reduced.matches)
        angle = (angle + (0.44 * elapsed) / 1000) % (2 * Math.PI);
      draw({
        angle: reduced.matches ? 1.08 : angle,
        intro,
        signal,
        pointer,
        hits: hits.map((hit) => ({ ...hit, age: (now - hit.start) / 1000 })),
      });
    }
    if (!reduced.matches && (visible || signal < duration)) request();
  }
  function highlight() {
    const now = performance.now();
    // Ignore synthesized hover on load and the click immediately after focus.
    if (reduced.matches || now - signalStart < 180) return;
    signalStart = now;
    request();
  }
  function point(e: MouseEvent) {
    const rect = button.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  }
  function reset() {
    moving = true;
    target = rest;
    request();
  }
  function updatePreference() {
    entrance = signalStart = -Infinity;
    target = rest;
    Object.assign(pointer, rest);
    hits = [];
    word.disabled = button.disabled = reduced.matches;
    request();
  }
  word.disabled = button.disabled = reduced.matches;
  new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    if (visible) {
      last = performance.now();
      request();
    }
  }).observe(button);
  reduced.addEventListener("change", updatePreference);
  word.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") highlight();
  });
  word.addEventListener("focus", () => {
    if (word.matches(":focus-visible")) highlight();
  });
  word.addEventListener("click", highlight);
  button.addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType === "touch") return;
    moving = true;
    target = { ...point(e), strength: 1 };
    request();
  });
  button.addEventListener("pointerleave", reset);
  button.addEventListener("pointercancel", reset);
  button.addEventListener("click", (e) => {
    if (reduced.matches) return;
    const origin = e.detail ? point(e) : rest;
    hits.push({ ...origin, start: performance.now() });
    if (hits.length > 3) hits.shift();
    request();
  });
  paint();
}
