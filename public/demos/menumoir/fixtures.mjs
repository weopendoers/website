// Invented examples for interface testing. These figures are not a food database.
import { addDays, today } from "./shared/ui.mjs";

export const demoGoal = "Include beans or whole grains in one example meal each day.";

const keys = ["kcal","protein","carbs","fat","fiber","sodium","potassium","calcium","iron","vitaminC","sugar","magnesium"];
function meal(name, notes, pattern, ...values) {
  if (keys.length !== values.length) throw Error("Incomplete example: " + name);
  return { name, notes, pattern, nutrients: Object.fromEntries(keys.map((key, i) => [key, values[i]])) };
}

const breakfasts = [
  meal("Blueberry oats", "Rolled oats with blueberries and pumpkin seeds.", /\b(oats|oatmeal)\b/i, 370,15,56,12,9,95,480,230,3,9,14,115),
  meal("Eggs and toast", "Two eggs and a slice of whole-grain toast.", /\beggs?\b/i, 310,19,25,15,4,410,265,115,3,0,3,37),
  meal("Yogurt and pear", "Plain yogurt with a sliced pear.", /\b(yogurt|yoghurt|pear)\b/i, 320,18,46,8,6,140,455,280,1,6,24,48),
  meal("Avocado toast", "Avocado and lime on sourdough toast.", /\bavocado\b/i, 390,10,46,19,10,520,720,85,2,14,4,74),
  meal("Banana smoothie", "A banana blended with milk and almond butter.", /\b(smoothie|banana)\b/i, 380,16,53,13,5,165,830,310,1,10,28,98),
];
const lunches = [
  meal("Chickpea grain bowl", "Chickpeas, cooked farro, cucumber, and lemon dressing.", /\b(chickpeas?|farro)\b/i, 530,22,77,15,15,490,790,125,5,17,8,115),
  meal("Lentil soup", "Lentils, carrots, tomatoes, and a bread roll.", /\blentils?\b/i, 420,20,65,9,12,680,705,95,6,21,9,81),
  meal("Bean and rice burrito", "Black beans, brown rice, and salsa in a tortilla.", /\b(burrito|black beans)\b/i, 510,21,76,14,13,765,750,160,4,18,5,106),
  meal("Chicken sandwich", "Chicken, lettuce, and tomato on whole wheat bread.", /\b(chicken|sandwich)\b/i, 480,35,50,16,6,690,570,140,3,15,7,66),
  meal("Tuna salad", "Tuna with greens, olives, and roasted potatoes.", /\btuna\b/i, 460,30,44,18,7,650,885,115,3,38,6,89),
];
const dinners = [
  meal("Tofu and vegetables", "Tofu, broccoli, and brown rice.", /\btofu\b/i, 570,29,72,19,10,625,910,310,5,65,7,122),
  meal("Salmon and rice", "Baked salmon with rice and green beans.", /\bsalmon\b/i, 620,40,65,22,6,470,930,76,3,18,4,108),
  meal("Tomato pasta", "Penne with tomato sauce and parmesan.", /\b(pasta|penne|spaghetti)\b/i, 545,21,84,14,7,760,675,195,4,24,11,89),
  meal("Vegetable curry", "Coconut curry with squash, peas, and rice.", /\bcurry\b/i, 605,16,90,20,11,710,820,124,4,32,10,96),
  meal("Beef noodles", "Stir-fried beef with noodles and peppers.", /\b(beef|noodles)\b/i, 660,37,83,20,6,895,720,90,5,57,8,82),
];
const snacks = [
  meal("Apple and peanut butter", "A medium apple and a tablespoon of peanut butter.", /\b(apple|peanut butter)\b/i, 190,4,28,8,5,75,295,19,1,8,20,35),
  meal("Hummus and carrots", "Carrot sticks with hummus.", /\bhummus\b/i, 165,6,19,8,6,285,395,54,2,7,7,42),
  meal("Orange and almonds", "An orange and a handful of almonds.", /\b(orange|almonds)\b/i, 225,7,23,14,7,5,460,125,1,68,14,87),
];
const menu = [...snacks, ...breakfasts, ...lunches, ...dinners];
export const examples = menu.map(({name,notes}) => ({name,notes}));

export function exampleEstimate(description = "") {
  const text = description.trim().toLowerCase();
  const sample = menu.find(({name,notes}) => [name,notes].some(s => s.toLowerCase() === text))
    ?? menu.find(({pattern}) => pattern.test(text));
  if (!sample) {
    throw Object.assign(new Error("Choose a sample meal or enter values manually. The demo cannot analyze photos or unfamiliar foods."), {status: 422});
  }
  return {
    name: sample.name,
    notes: "Fictional preset: " + sample.notes + " Check portions and values before saving. Photos are not analyzed.",
    nutrients: {...sample.nutrients},
  };
}

export function sampleMeals(day = today()) {
  // A fixed seed gives every visitor the same walkthrough, relative to today.
  let seed = 917;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32);
  const rows = [];
  for (let age = 89; age >= 0; age--) {
    const date = addDays(day, -age);
    for (const [group, hour] of [[breakfasts,8],[lunches,12],[snacks,15],[dinners,18]]) {
      if (group === snacks && (!age || random() < 0.3)) continue;
      const index = age < 3 ? age : Math.floor(random() * group.length);
      const {name, notes, nutrients} = group[index];
      const minute = age ? Math.floor(random()*60) : {8:0,12:25,18:45}[hour];
      const time = [hour, minute].map(n => String(n).padStart(2,"0")).join(":");
      rows.push({
        id: `example-${age}-${hour}`, local: `${date}T${time}:00`, version: 1,
        source: "manual", name, notes, zone: "UTC", offset: "+00:00", nutrients: {...nutrients},
      });
    }
  }
  return rows;
}

export function sampleReports(day = today(), entries = sampleMeals(day)) {
  const yesterday = addDays(day, -1);
  const weeklyEnd = addDays(day, -((new Date(day).getUTCDay() + 6) % 7) - 1);
  const monthEnd = addDays(day.slice(0, 7) + "-01", -1);
  const year = Number(day.slice(0, 4));
  const firstHalf = day < `${year}-07-01`;
  return [
    ["daily", yesterday, yesterday],
    ["weekly", addDays(weeklyEnd, -6), weeklyEnd],
    ["monthly", monthEnd.slice(0, 7) + "-01", monthEnd],
    ["half-year", firstHalf ? `${year - 1}-07-01` : `${year}-01-01`, firstHalf ? `${year - 1}-12-31` : `${year}-06-30`],
    ["annual", `${year - 1}-01-01`, `${year - 1}-12-31`],
  ].map(([kind, from, to]) => {
    const rows = entries.filter(({local}) => local.slice(0,10) >= from && local.slice(0,10) <= to);
    const loggedDays = new Set(rows.map(e => e.local.slice(0,10))).size;
    const byFiber = rows.toSorted((a,b) => b.nutrients.fiber - a.nutrients.fiber);
    const top = byFiber[0];
    const avg = key => Math.round(rows.reduce((sum,e) => sum+e.nutrients[key],0)/loggedDays);
    return {
      kind, from, to, loggedDays, meals: rows.length,
      calendarDays: (Date.parse(to) - Date.parse(from)) / 86400000 + 1,
      findings: [], loggedFoods: [], goal: demoGoal,
      generatedAt: `${addDays(to, 1)}T06:00:00Z`,
      model: "Fictional demo", effort: "sample",
      analysis: top ? {
        overview: kind === "daily" ? `The sample meals added up to ${avg("protein")} g of protein and ${avg("fiber")} g of fiber.` :
          `The example journal averaged ${avg("protein")} g of protein and ${avg("fiber")} g of fiber per logged day.`,
        patterns: [`${top.name} was a leading source of fiber at ${top.nutrients.fiber} g per entry.`],
        nextSteps: [`Search for “${top.name}” in Food log to check the ingredients and serving notes.`],
      } : {overview:"This period falls outside the 90-day sample journal.", patterns:[], nextSteps:[]},
    };
  });
}
