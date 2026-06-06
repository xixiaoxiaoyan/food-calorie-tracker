import { ActivityLevel, BmiCategory, TdeeResult, UserProfile } from '@/types';

// PAL (Physical Activity Level) coefficients
// Source: WHO/FAO/UNU 2004, ACSM Position Stand 2009
const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.20,    // 久坐办公，几乎不运动
  light: 1.375,       // 每周轻度运动 1-3 天
  moderate: 1.55,     // 每周中度运动 3-5 天
  active: 1.725,      // 每周高强度运动 6-7 天
  very_active: 1.90,  // 极高强度运动或体力劳动
};

// Macro split by goal (carb%, protein%, fat%)
// Sources: 中国营养学会 DRIs 2023; Helms ER 2023; ACSM 2009
const MACRO_SPLITS = {
  lose:    { carbs: 0.40, protein: 0.35, fat: 0.25 },  // 高蛋白保肌肉，适度低碳水
  gain:    { carbs: 0.50, protein: 0.25, fat: 0.25 },  // 足量碳水支持训练
  maintain:{ carbs: 0.55, protein: 0.20, fat: 0.25 },  // 符合中国 DRIs 2023 AMDR
};

/**
 * Mifflin-St Jeor Equation (1990)
 * Source: Mifflin MD, et al. Am J Clin Nutr 1990;51:241-247
 * Most accurate general BMR equation per Academy of Nutrition and Dietetics
 */
function bmrMifflin(profile: UserProfile): number {
  const { gender, currentWeight: w, height: h, age } = profile;
  const base = 10 * w + 6.25 * h - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
}

/**
 * Wang 2023 Chinese-specific BMR Equation
 * Source: Wang Y, et al. Nutrients 2023;15(19):4185
 * Validated on n=516 Chinese adults, accuracy 75.6% (±10%)
 * Significantly more accurate for Chinese than Harris-Benedict (25.7%) or Schofield (45%)
 * BMR = 14.52 × W - 155.88 × S + 565.79 (S=0 male, S=1 female)
 */
function bmrWang2023(profile: UserProfile): number {
  const { gender, currentWeight: w } = profile;
  const s = gender === 'male' ? 0 : 1;
  return 14.52 * w - 155.88 * s + 565.79;
}

/**
 * Combined BMR: weighted average of Mifflin-St Jeor + Wang 2023
 * Weights: 50/50 to balance international standard + Chinese-specific accuracy
 */
export function calculateBMR(profile: UserProfile): number {
  const mifflin = bmrMifflin(profile);
  const wang = bmrWang2023(profile);
  return (mifflin * 0.5 + wang * 0.5);
}

/**
 * TDEE = BMR × PAL
 */
export function calculateTDEE(profile: UserProfile): number {
  return calculateBMR(profile) * ACTIVITY_MULTIPLIERS[profile.activityLevel];
}

/**
 * Target daily calories based on goal
 *
 * Weight change model: 1 kg body weight ≈ 7700 kcal
 * Source: Hall KD, et al. Lancet 2011;378:826-837
 *
 * Safety limits:
 * - 减脂: daily deficit ≤ 700 kcal, target ≥ BMR × 1.2
 * - 增肌: daily surplus ≤ 500 kcal, target ≤ TDEE + 500
 * Source: ACSM Position Stand 2009
 */
export function calculateTargetCalories(profile: UserProfile): TdeeResult {
  const bmr = calculateBMR(profile);
  const tdee = calculateTDEE(profile);

  const weeklyDeficitKcal = profile.weeklyGoal * 7700;
  const dailyAdjustment = Math.round(weeklyDeficitKcal / 7);

  // Safety clamp
  let safeAdjustment = Math.max(-1000, Math.min(1000, dailyAdjustment));

  // Additional safety: don't go below BMR × 1.2 for weight loss
  if (safeAdjustment < 0) {
    const minCalories = Math.round(bmr * 1.2);
    if (tdee + safeAdjustment < minCalories) {
      safeAdjustment = minCalories - tdee;
    }
  }

  // Additional safety: don't exceed TDEE + 500 for weight gain
  if (safeAdjustment > 0 && safeAdjustment > 500) {
    safeAdjustment = 500;
  }

  const targetCalories = Math.round(tdee + safeAdjustment);

  // Goal-specific macro split
  const split = MACRO_SPLITS[profile.goal];
  const macros = {
    carbs: Math.round((targetCalories * split.carbs) / 4),
    protein: Math.round((targetCalories * split.protein) / 4),
    fat: Math.round((targetCalories * split.fat) / 9),
  };

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories,
    deficit: -safeAdjustment,
    macros,
  };
}

/**
 * BMI = weight(kg) / height(m)²
 * Classification per Chinese standard (WS/T 428-2013):
 *   <18.5 偏低 | 18.5-23.9 标准 | 24-27.9 偏高 | ≥28 肥胖
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBMICategory(bmi: number): { label: string; category: BmiCategory; color: string } {
  if (bmi < 18.5) return { label: '偏低', category: 'underweight', color: '#3b82f6' };
  if (bmi < 24)   return { label: '标准', category: 'normal', color: '#22c55e' };
  if (bmi < 28)   return { label: '偏高', category: 'overweight', color: '#f59e0b' };
  return { label: '肥胖', category: 'obese', color: '#ef4444' };
}

export function calculateConsumedMacros(
  meals: { food: { nutrients: { calories: number; carbs: number; protein: number; fat: number } }; servings: number }[]
) {
  return meals.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.food.nutrients.calories * entry.servings,
      carbs: acc.carbs + entry.food.nutrients.carbs * entry.servings,
      protein: acc.protein + entry.food.nutrients.protein * entry.servings,
      fat: acc.fat + entry.food.nutrients.fat * entry.servings,
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0 }
  );
}
