/* global document */
const get = (s) => document.querySelector(s);
const voice = get("audio");
const seek = get(".sound input");
const play = get("#play");
function sync() {
  const pos = Math.min(7, voice.currentTime);
  const active = !voice.paused && !voice.ended;
  play.classList.toggle("playing", active);
  play.setAttribute(
    "aria-label",
    active
      ? "Pause question"
      : voice.ended
        ? "Replay question"
        : "Play question",
  );
  seek.value = String(pos);
  get("#elapsed").setAttribute("width", (440 * pos) / 7);
  seek.setAttribute("aria-valuetext", pos.toFixed(1) + " of 7 seconds");
  get(".clock").textContent = "0:0" + Math.ceil(7 - pos);
}
function fallback() {
  voice.controls = true;
  get(".transport").hidden = true;
  get("#listen details").open = true;
}
for (const ev of [
  "timeupdate",
  "ended",
  "loadedmetadata",
  "play",
  "pause",
  "seeked",
])
  voice.addEventListener(ev, sync);
play.addEventListener("click", async () => {
  if (!voice.paused) return voice.pause();
  if (voice.ended) voice.currentTime = 0;
  try {
    await voice.play();
  } catch (e) {
    if (e.name !== "AbortError") fallback();
  }
});
seek.addEventListener("input", () => {
  voice.currentTime = Number(seek.value);
  sync();
});
voice.addEventListener("error", fallback);
if (!voice.error) {
  voice.controls = false;
  get(".transport").hidden = false;
  sync();
}
const tips = [
  get("#retry output").textContent,
  "Add what you usually do there.",
  "Describe one thing you can see there.",
  "You answered both parts. Try another place.",
];
function check() {
  get("#retry output").textContent =
    tips[Number(get("#place").checked) + 2 * Number(get("#habit").checked)];
}
get("#retry fieldset").addEventListener("change", check);
check();

// The guest site's per-answer estimate. Keep the illustration local.
const reviews = get("#reviews");
const centsPerReview = 3;
function showEstimate() {
  const count = reviews.valueAsNumber;
  const label = count + " of " + reviews.max;
  get("#count").textContent = label;
  reviews.setAttribute("aria-valuetext", label);
  get("#amount").value = "$" + ((count * centsPerReview) / 100).toFixed(2);
}
reviews.addEventListener("input", showEstimate);
showEstimate();
