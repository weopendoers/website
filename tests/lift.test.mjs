import assert from "node:assert/strict";
import test from "node:test";
import { connectLift } from "../src/components/lift-motion.ts";

function clock(t, reduced = false) {
  let now = 0;
  const queue = [];
  const media = new globalThis.EventTarget();
  media.matches = reduced;
  t.mock.method(globalThis.performance, "now", () => now);
  globalThis.matchMedia = () => media;
  globalThis.requestAnimationFrame = (callback) => queue.push(callback);
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(button) {
      button.setVisible = (isIntersecting) =>
        this.callback([{ isIntersecting }]);
    }
  };
  t.after(() => {
    delete globalThis.IntersectionObserver;
    delete globalThis.matchMedia;
    delete globalThis.requestAnimationFrame;
  });
  return (milliseconds) => {
    for (const end = now + milliseconds; now < end;) {
      now += 20;
      for (const callback of queue.splice(0)) callback(now);
    }
    return queue.length;
  };
}

function mount() {
  const frames = [];
  const word = new globalThis.EventTarget();
  word.classList = { toggle: (_, on) => (word.lit = on) };
  word.style = { setProperty() {} };
  const button = new globalThis.EventTarget();
  connectLift(word, button, ({ angle, intro, signal, pointer, hits }) => {
    frames.push({
      angle,
      intro,
      signal,
      lit: word.lit,
      strength: pointer.strength,
      hits,
    });
  });
  return { word, button, frames };
}

test("each mount runs one entrance, then only replays the highlight on demand", (t) => {
  const advance = clock(t);
  for (let i = 0; i < 2; i++) {
    const { word, frames, button } = mount();
    assert.equal(advance(2600), 1);
    assert.ok(frames[0].intro < 0.1);
    assert.equal(
      frames.filter((f, j) => f.lit && !frames[j - 1]?.lit).length,
      1,
    );
    assert.ok(frames.at(-1).signal >= 2.25);
    assert.equal(word.lit, false);
    const count = frames.length;
    advance(16000);
    const loop = frames.slice(count);
    assert.ok(loop.length > 300 && loop.length <= 500);
    assert.ok(loop.every((frame) => !frame.lit));
    const turn = loop.findIndex(
      (frame, i) => i > 0 && frame.angle < loop[i - 1].angle,
    );
    assert.ok(turn > 0);
    const step = loop[turn].angle + 2 * Math.PI - loop[turn - 1].angle;
    assert.ok(Math.abs(step - 0.44 * 0.04) < 1e-6);

    word.dispatchEvent(new globalThis.Event("click"));
    advance(100);
    assert.equal(word.lit, true);
    assert.ok(frames.at(-1).signal < 0.2);
    assert.ok(frames.at(-1).intro > 1);
    assert.equal(advance(2500), 1);
    assert.equal(word.lit, false);
    button.setVisible(false);
    assert.equal(advance(100), 0);
  }
});

test("the loop pauses offscreen and resumes without replaying the entrance", (t) => {
  const advance = clock(t);
  const { button, frames } = mount();
  advance(5000);
  const before = frames.at(-1);
  button.setVisible(false);
  assert.equal(advance(10000), 0);
  assert.equal(frames.at(-1), before);
  button.setVisible(true);
  assert.equal(advance(40), 1);
  const after = frames.at(-1);
  assert.ok(after.angle > before.angle && after.angle - before.angle < 0.02);
  assert.equal(after.lit, false);
  assert.ok(after.intro > 1.2);
});

test("mouse movement and ripples settle back into the ongoing loop", (t) => {
  const advance = clock(t);
  const { button, frames } = mount();
  button.getBoundingClientRect = () => ({
    left: 10,
    top: 20,
    width: 400,
    height: 300,
  });
  const position = {
    pointerType: "mouse",
    clientX: 110,
    clientY: 245,
    detail: 1,
  };
  assert.equal(advance(10000), 1);
  button.dispatchEvent(
    Object.assign(new globalThis.Event("pointermove"), position),
  );
  advance(20);
  assert.ok(frames.at(-1).strength > 0 && frames.at(-1).strength < 1);
  assert.equal(advance(1000), 1);
  assert.equal(frames.at(-1).strength, 1);
  button.dispatchEvent(Object.assign(new globalThis.Event("click"), position));
  advance(20);
  const [hit] = frames.at(-1).hits;
  assert.equal(hit.x, 0.25);
  assert.equal(hit.y, 0.75);
  button.dispatchEvent(new globalThis.Event("pointerleave"));
  assert.equal(advance(3000), 1);
  assert.equal(frames.at(-1).strength, 0);
  assert.equal(frames.at(-1).hits.length, 0);
});

test("reduced motion starts with a finished sprout and no autoplay", (t) => {
  const advance = clock(t, true);
  const { frames, word, button } = mount();
  assert.equal(advance(3000), 0);
  assert.equal(frames.length, 1);
  assert.ok(frames[0].intro > 1.2 && frames[0].signal >= 2.25);
  assert.equal(word.lit, false);
  assert.equal(word.disabled, true);
  assert.equal(button.disabled, true);
});

test("built homepage pairs everyone with one Lift canvas and no legacy illustration", async () => {
  const { readFile } = await import("node:fs/promises");
  const home = await readFile("dist/index.html", "utf8");
  const hero = home.match(
    /<section class="hero wrap"[^>]*>(.*?)<\/section>/s,
  )?.[1];
  assert.ok(hero);
  assert.match(
    hero,
    /<button[^>]+id="everyone"[^>]*>\s*everyone\.\s*<\/button>/,
  );
  assert.equal(hero.match(/<canvas\b/g)?.length, 1);
  assert.doesNotMatch(hero, /<svg\b|id="studio"/);
  const mask = hero.match(/data-rows="([01 ]+)"/)?.[1];
  assert.ok(mask?.includes("1") && mask.includes("0"));
});

test("the everyone underline only appears during the highlight, even on touchscreens", async () => {
  const { readFile } = await import("node:fs/promises");
  const home = await readFile("dist/index.html", "utf8");
  const styles = [home];
  for (const [, href] of home.matchAll(/href="(\/[^"]+\.css)"/g)) {
    styles.push(await readFile(`dist${href}`, "utf8"));
  }
  const underlines = styles.join("\n").match(/#everyone[^{}]*?::?after/g);
  assert.ok(underlines?.length);
  for (const selector of underlines) {
    assert.match(selector, /\.lit::?after$/);
  }
});
