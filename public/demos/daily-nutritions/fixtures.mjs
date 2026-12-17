// Fictional meal descriptions and illustrative nutrient values written for this demo.
export const exampleDate = "2026-01-08";

const meals = [
  ["2026-01-06T08:15", "Yogurt and pear", "Plain yogurt, sliced pear, and oat flakes.", 320, 18, 46, 8, 6],
  ["2026-01-06T12:30", "Bean and rice burrito", "Black beans, brown rice, and salsa.", 510, 21, 76, 14, 13],
  ["2026-01-07T08:20", "Eggs and toast", "Two eggs and a slice of whole-grain toast.", 310, 19, 25, 15, 4],
  ["2026-01-07T12:10", "Lentil soup", "Lentils, carrots, tomatoes, and a bread roll.", 420, 20, 65, 9, 12],
  ["2026-01-08T08:00", "Blueberry oats", "Rolled oats with blueberries and pumpkin seeds.", 370, 15, 56, 12, 9],
  ["2026-01-08T12:25", "Chickpea grain bowl", "Chickpeas, cooked farro, cucumber, and lemon dressing.", 530, 22, 77, 15, 15],
  ["2026-01-08T18:45", "Tofu and vegetables", "Tofu, broccoli, and brown rice.", 570, 29, 72, 19, 10],
];

export function sampleMeals() {
  return meals.map(([local, name, notes, kcal, protein, carbs, fat, fiber], index) => ({
    id: `example-${index}`,
    local,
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
    notes: "Example input: one medium apple and one tablespoon of peanut butter.",
    local: `${exampleDate}T15:30`,
    nutrients: { kcal: 190, protein: 4, carbs: 28, fat: 8, fiber: 5 },
  };
}
