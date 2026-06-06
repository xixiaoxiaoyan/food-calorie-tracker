// ============ User Profile ============
export interface UserProfile {
  gender: 'male' | 'female';
  age: number;
  height: number; // cm
  currentWeight: number; // kg
  targetWeight: number; // kg
  activityLevel: ActivityLevel;
  goal: 'lose' | 'maintain' | 'gain';
  weeklyGoal: number; // kg per week, e.g. -0.5 for losing
}

export type ActivityLevel =
  | 'sedentary'      // 1.2 - office job, little exercise
  | 'light'          // 1.375 - light exercise 1-3 days/week
  | 'moderate'       // 1.55 - moderate exercise 3-5 days/week
  | 'active'         // 1.725 - hard exercise 6-7 days/week
  | 'very_active';   // 1.9 - very hard exercise, physical job

// ============ Nutrition ============
export interface MacroNutrients {
  calories: number; // kcal
  carbs: number;    // g
  protein: number;  // g
  fat: number;      // g
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  servingSize: number; // grams
  servingDescription: string; // e.g. "1 serving (200g)"
  nutrients: MacroNutrients;
  source: 'database' | 'llm';
  thumbnailUrl?: string;
}

export interface FoodSearchResult {
  items: FoodItem[];
  engine: 'database' | 'llm';
  query: string;
}

// ============ Meals ============
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealEntry {
  id: string;
  type: MealType;
  food: FoodItem;
  servings: number;
  loggedAt: string; // ISO date string
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  meals: MealEntry[];
  weight?: number;
}

// ============ Weight ============
export interface WeightRecord {
  date: string; // YYYY-MM-DD
  weight: number; // kg
  bmi?: number;
  bmiCategory?: BmiCategory;
}

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

// ============ TDEE Calculation ============
export interface TdeeResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
  deficit: number;
  macros: {
    carbs: number;     // g
    protein: number;   // g
    fat: number;       // g
  };
}

// ============ API ============
export type PlanMode = 'takeout' | 'homemade' | 'light';
export interface EngineAResponse {
  success: boolean;
  data?: FoodItem[];
  error?: string;
}

export interface EngineBResponse {
  success: boolean;
  data?: FoodItem;
  error?: string;
}
