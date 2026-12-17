// Fictional meal descriptions and illustrative nutrient values written for this demo.
import { addDays, today } from "./shared/ui.mjs";

export const demoGoal = "Include beans or whole grains in one example meal each day.";

const meals = [
  ["2026-01-06T08:15", "Yogurt and pear", "Plain yogurt, sliced pear, and oat flakes.", 320, 18, 46, 8, 6],
  ["2026-01-06T12:30", "Bean and rice burrito", "Black beans, brown rice, and salsa.", 510, 21, 76, 14, 13],
  ["2026-01-07T08:20", "Eggs and toast", "Two eggs and a slice of whole-grain toast.", 310, 19, 25, 15, 4],
  ["2026-01-07T12:10", "Lentil soup", "Lentils, carrots, tomatoes, and a bread roll.", 420, 20, 65, 9, 12],
  ["2026-01-08T08:00", "Blueberry oats", "Rolled oats with blueberries and pumpkin seeds.", 370, 15, 56, 12, 9],
  ["2026-01-08T12:25", "Chickpea grain bowl", "Chickpeas, cooked farro, cucumber, and lemon dressing.", 530, 22, 77, 15, 15],
  ["2026-01-08T18:45", "Tofu and vegetables", "Tofu, broccoli, and brown rice.", 570, 29, 72, 19, 10],
];

export function sampleMeals(day = today()) {
  return meals.map(([local, name, notes, kcal, protein, carbs, fat, fiber], index) => ({
    id: `example-${index}`,
    local: `${addDays(day, Number(local.slice(8, 10)) - 8)}T${local.slice(11)}:00`,
    version: 1,
    source: "manual",
    name,
    notes,
    zone: "UTC",
    offset: "+00:00",
    nutrients: { kcal, protein, carbs, fat, fiber },
  }));
}

export function exampleEstimate() {
  return {
    name: "Apple and peanut butter",
    notes: "Fictional estimate for a medium apple and one tablespoon of peanut butter. Review these example values before saving.",
    nutrients: { kcal: 190, protein: 4, carbs: 28, fat: 8, fiber: 5 },
  };
}

export function sampleReports(day = today()) {
  const yesterday = addDays(day, -1);
  const weeklyEnd = addDays(day, -((new Date(day).getUTCDay() + 6) % 7) - 1);
  const monthEnd = addDays(day.slice(0, 7) + "-01", -1);
  const year = Number(day.slice(0, 4));
  const firstHalf = day < `${year}-07-01`;
  return [
    ["daily", yesterday, yesterday, 1, 2],
    ["weekly", addDays(weeklyEnd, -6), weeklyEnd, 2, 4],
    ["monthly", monthEnd.slice(0, 7) + "-01", monthEnd, 8, 16],
    ["half-year", firstHalf ? `${year - 1}-07-01` : `${year}-01-01`, firstHalf ? `${year - 1}-12-31` : `${year}-06-30`, 25, 50],
    ["annual", `${year - 1}-01-01`, `${year - 1}-12-31`, 38, 76],
  ].map(([kind, from, to, loggedDays, meals]) => ({
    kind, from, to, loggedDays, meals,
    calendarDays: (Date.parse(to) - Date.parse(from)) / 86400000 + 1,
    first: "08:20", last: "12:10", findings: [], loggedFoods: [],
    goal: demoGoal,
    generatedAt: `${addDays(to, 1)}T06:00:00Z`,
    model: "Fictional demo", effort: "sample",
    analysis: {
      overview: "This fictional summary shows how a completed report is displayed.",
      patterns: ["The example journal includes lentils, oats, and chickpeas."],
      nextSteps: ["Open the Food log to see which meals contributed to the recorded totals."],
    },
  }));
}
