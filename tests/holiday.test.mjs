import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { connectGreeting } from "../src/components/holiday.ts";

function mount(t, now) {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: now.getTime() });
  globalThis.window = Object.assign(new globalThis.EventTarget(), {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  });
  globalThis.document = new globalThis.EventTarget();
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  let current;
  connectGreeting((season) => {
    current = season ?? "original";
  });
  return () => current;
}

test("a single open homepage follows local midnight through all three changes", (t) => {
  const state = mount(t, new Date(2026, 11, 23, 23, 59, 59, 999));
  assert.equal(state(), "original");
  for (const [date, before, after] of [
    [new Date(2026, 11, 24), "original", "holiday"],
    [new Date(2027, 0, 1), "holiday", "new-year"],
    [new Date(2027, 0, 4), "new-year", "original"],
  ]) {
    t.mock.timers.tick(date.getTime() - Date.now() - 1);
    assert.equal(state(), before);
    t.mock.timers.tick(1);
    assert.equal(state(), after);
  }
});

test("returning from sleep or page cache catches up without an annual repeat", (t) => {
  const state = mount(t, new Date(2026, 11, 25));
  assert.equal(state(), "holiday");
  t.mock.timers.setTime(new Date(2027, 0, 2).getTime());
  globalThis.document.dispatchEvent(new globalThis.Event("visibilitychange"));
  assert.equal(state(), "new-year");
  t.mock.timers.setTime(new Date(2027, 0, 5).getTime());
  globalThis.window.dispatchEvent(new globalThis.Event("pageshow"));
  assert.equal(state(), "original");
  t.mock.timers.setTime(new Date(2027, 11, 25).getTime());
  globalThis.window.dispatchEvent(new globalThis.Event("focus"));
  assert.equal(state(), "original");
});

test("the decoration defaults to hidden and stays out of search", () => {
  const home = readFileSync("dist/index.html", "utf8");
  assert.match(home, /<template id="holiday-greeting"/);
  assert.match(home, /Happy holidays!/);
  assert.match(home, /Happy New Year!/);
  assert.doesNotMatch(
    readFileSync("dist/search-index.json", "utf8"),
    /Happy holidays!|Happy New Year!/,
  );
});
