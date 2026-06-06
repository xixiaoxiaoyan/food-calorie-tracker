import { LocalFood } from './food-db';
import { FOOD_DATABASE } from './food-db';

export type PlanMode = 'takeout' | 'homemade' | 'light';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface MealPlan {
  slot: MealSlot;
  foods: LocalFood[];
  totalCalories: number;
  totalCarbs: number;
  totalProtein: number;
  totalFat: number;
}

const SLOT_CALORIE_RATIO: Record<MealSlot, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.30,
  snack: 0.10,
};

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
};

// Category preferences per mode and slot
const MODE_CATEGORIES: Record<PlanMode, Record<MealSlot, string[]>> = {
  takeout: {
    breakfast: ['快餐', '主食', '蛋类', '奶制品', '豆制品'],
    lunch: ['快餐', '主食', '肉类', '海鲜', '蔬菜', '汤类'],
    dinner: ['快餐', '主食', '肉类', '海鲜', '蔬菜', '汤类'],
    snack: ['零食', '甜点', '饮品', '水果'],
  },
  homemade: {
    breakfast: ['主食', '蛋类', '奶制品', '豆制品', '蔬菜'],
    lunch: ['主食', '肉类', '蔬菜', '豆制品', '汤类'],
    dinner: ['主食', '肉类', '海鲜', '蔬菜', '汤类', '豆制品'],
    snack: ['水果', '奶制品', '零食', '饮品'],
  },
  light: {
    breakfast: ['蛋类', '奶制品', '豆制品', '蔬菜'],
    lunch: ['肉类', '蔬菜', '豆制品', '主食'],
    dinner: ['海鲜', '蔬菜', '豆制品', '蛋类', '主食'],
    snack: ['水果', '奶制品', '零食'],
  },
};

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function scoreFood(food: LocalFood, targetCal: number, targetProtein: number, mode: PlanMode): number {
  let score = 0;

  // Calorie closeness to a reasonable portion of the target
  const ratio = food.calories / Math.max(targetCal, 1);
  if (ratio > 0.3 && ratio < 1.2) score += 30;
  else if (ratio > 0.15 && ratio < 1.5) score += 15;

  // Protein density bonus (especially for light mode)
  const proteinRatio = food.protein / Math.max(food.calories, 1) * 4;
  if (mode === 'light') {
    score += proteinRatio * 40;
  } else {
    score += proteinRatio * 15;
  }

  // Low calorie density bonus for light mode
  if (mode === 'light' && food.calories < 200) score += 10;

  // Variety: slightly prefer less common categories
  score += Math.random() * 10;

  return score;
}

function pickFoodsForSlot(
  slot: MealSlot,
  targetCal: number,
  targetProtein: number,
  mode: PlanMode,
  seed: number,
): LocalFood[] {
  const preferredCats = MODE_CATEGORIES[mode][slot];
  const candidates = FOOD_DATABASE.filter((f) => preferredCats.includes(f.category));

  if (candidates.length === 0) return [];

  // Deterministic-ish shuffle using seed
  const shuffled = shuffleArray(candidates).sort((a, b) => {
    const sa = scoreFood(a, targetCal, targetProtein, mode);
    const sb = scoreFood(b, targetCal, targetProtein, mode);
    return sb - sa;
  });

  const selected: LocalFood[] = [];
  let remainingCal = targetCal;
  let remainingProtein = targetProtein;

  for (const food of shuffled) {
    if (remainingCal <= 0) break;
    if (selected.length >= 4) break;

    const foodCal = food.calories;
    if (foodCal > remainingCal * 1.3) continue; // skip if too much for remaining

    selected.push(food);
    remainingCal -= foodCal;
    remainingProtein -= food.protein;

    // If we've used >60% of target and remaining is small, stop
    if (remainingCal < targetCal * 0.15) break;
  }

  return selected;
}

export function generateMealPlan(
  targetCalories: number,
  targetCarbs: number,
  targetProtein: number,
  targetFat: number,
  mode: PlanMode,
  seed: number = Date.now(),
): MealPlan[] {
  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

  return slots.map((slot) => {
    const slotCal = Math.round(targetCalories * SLOT_CALORIE_RATIO[slot]);
    const slotProtein = Math.round(targetProtein * SLOT_CALORIE_RATIO[slot]);
    const foods = pickFoodsForSlot(slot, slotCal, slotProtein, mode, seed + slot.length);

    const totals = foods.reduce(
      (acc, f) => ({
        cal: acc.cal + f.calories,
        carbs: acc.carbs + f.carbs,
        protein: acc.protein + f.protein,
        fat: acc.fat + f.fat,
      }),
      { cal: 0, carbs: 0, protein: 0, fat: 0 },
    );

    return {
      slot,
      foods,
      totalCalories: totals.cal,
      totalCarbs: totals.carbs,
      totalProtein: totals.protein,
      totalFat: totals.fat,
    };
  });
}

export function getSlotLabel(slot: MealSlot): string {
  return SLOT_LABELS[slot];
}

export function getSlotIcon(slot: MealSlot): string {
  switch (slot) {
    case 'breakfast': return '🌅';
    case 'lunch': return '☀️';
    case 'dinner': return '🌙';
    case 'snack': return '🍎';
  }
}

export function getModeLabel(mode: PlanMode): string {
  switch (mode) {
    case 'takeout': return '外卖';
    case 'homemade': return '自制';
    case 'light': return '轻食';
  }
}
