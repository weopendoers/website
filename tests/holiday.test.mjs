import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  anniversaryGreeting,
  connectGreeting,
  seasonOn,
} from "../src/components/holiday.ts";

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

test("returning from sleep or page cache catches up across years", (t) => {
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
  assert.equal(state(), "holiday");
});

test("the decoration defaults to hidden and stays out of search", () => {
  const home = readFileSync("dist/index.html", "utf8");
  assert.match(home, /<template id="holiday-greeting"/);
  assert.match(home, /Happy holidays!/);
  assert.match(home, /Happy New Year!/);
  for (const scene of [
    "spring",
    "valentine",
    "pi",
    "earth",
    "access",
    "fourth",
    "moon",
    "halloween",
    "thanks",
    "anniversary",
  ]) {
    assert.equal(home.split('data-scene="' + scene + '"').length - 1, 2, scene);
  }
  assert.doesNotMatch(
    readFileSync("dist/search-index.json", "utf8"),
    /Happy holidays!|Happy New Year!|Happy Lunar New Year!|Happy Halloween!|since our first post!/,
  );
});

test("all 2027 dates have exactly the intended local greeting, including consecutive days", () => {
  const days = new Map([
    [101, "new-year"],
    [102, "new-year"],
    [103, "new-year"],
    [205, "spring"],
    [206, "spring"],
    [207, "spring"],
    [208, "spring"],
    [214, "valentine"],
    [314, "pi"],
    [422, "earth"],
    [520, "access"],
    [704, "fourth"],
    [915, "moon"],
    [1031, "halloween"],
    [1125, "thanks"],
    [1126, "anniversary"],
  ]);
  for (let d = 1; d <= 365; d++) {
    const date = new Date(2027, 0, d);
    const key = (date.getMonth() + 1) * 100 + date.getDate();
    assert.equal(
      seasonOn(date),
      key >= 1224 ? "holiday" : (days.get(key) ?? null),
      String(date),
    );
  }
});

test("midnight switches from gratitude to anniversary and restores the sprout", (t) => {
  const state = mount(t, new Date(2027, 10, 24, 23, 59, 59, 999));
  assert.equal(state(), "original");
  t.mock.timers.tick(1);
  assert.equal(state(), "thanks");
  t.mock.timers.tick(86400000);
  assert.equal(state(), "anniversary");
  t.mock.timers.tick(86400000);
  assert.equal(state(), "original");
});

test("moving dates follow the year, including month changes and overlaps", () => {
  for (const [day, scene] of [
    ["2028-01-25", "spring"],
    ["2028-01-29", null],
    ["2028-02-06", null],
    ["2028-05-18", "access"],
    ["2028-10-03", "moon"],
    ["2028-11-23", "thanks"],
    ["2029-02-14", "valentine"],
    ["2033-02-02", "spring"],
    ["2033-02-03", null],
    ["2037-11-25", "thanks"],
    ["2037-11-26", "anniversary"],
    ["2040-09-20", "moon"],
    ["2048-02-13", "valentine"],
    ["2048-02-14", "spring"],
    ["2063-10-06", "moon"],
    ["2100-02-09", "spring"],
    ["2100-09-18", "moon"],
  ])
    assert.equal(seasonOn(new Date(day + "T12:00:00")), scene, day);
});

test("an open tab crosses the March clock change without drifting into the next day", (t) => {
  const state = mount(t, new Date(2027, 2, 13, 23, 59, 59, 999));
  t.mock.timers.tick(1);
  assert.equal(state(), "pi");
  t.mock.timers.tick(new Date(2027, 2, 15).getTime() - Date.now() - 1);
  assert.equal(state(), "pi");
  t.mock.timers.tick(1);
  assert.equal(state(), "original");
});

test("the anniversary names the milestone and gives the elapsed time in years", () => {
  assert.equal(anniversaryGreeting(1), "One year since our first post!");
  assert.equal(anniversaryGreeting(2), "2 years since our first post!");
  assert.equal(anniversaryGreeting(11), "11 years since our first post!");
});

test("each checked year includes all twelve scenes and restores the original between them", () => {
  for (let year = 2027; year <= 2100; year++) {
    const totals = new Map();
    const day = new Date(year, 0, 1, 12);
    while (day.getFullYear() === year) {
      const scene = seasonOn(day);
      totals.set(scene, (totals.get(scene) ?? 0) + 1);
      day.setDate(day.getDate() + 1);
    }
    assert.equal(totals.size, 13, String(year));
    assert.equal(totals.get("holiday"), 8);
    assert.equal(totals.get("new-year"), 3);
    assert.ok([3, 4].includes(totals.get("spring")));
    for (const scene of [
      "valentine",
      "pi",
      "earth",
      "access",
      "fourth",
      "moon",
      "halloween",
      "thanks",
      "anniversary",
    ]) {
      assert.equal(totals.get(scene), 1, year + " " + scene);
    }
  }
});
