'use client';

import { useState, useCallback } from 'react';
import { useAppStore } from '@/store';
import { calculateTargetCalories, calculateConsumedMacros } from '@/lib/calculations';
import { generateMealPlan, getSlotLabel, getModeLabel, PlanMode, MealSlot } from '@/lib/meal-planner';
import { LocalFood } from '@/lib/food-db';
import { FoodItem, MealType } from '@/types';

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const MODES: PlanMode[] = ['takeout', 'homemade', 'light'];

const SLOT_ICONS: Record<MealSlot, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

const SLOT_TO_MEAL: Record<MealSlot, MealType> = {
  breakfast: 'breakfast',
  lunch: 'lunch',
  dinner: 'dinner',
  snack: 'snack',
};

export default function PlanView() {
  const { profile, dailyLogs, addMeal } = useAppStore();
  const [mode, setMode] = useState<PlanMode>('takeout');
  const [seed, setSeed] = useState(Date.now());
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayMeals = dailyLogs[today]?.meals || [];
  const consumed = calculateConsumedMacros(todayMeals);

  const handleRefresh = useCallback(() => {
    setSeed(Date.now());
  }, []);

  const handleAddFood = useCallback((food: LocalFood, slot: MealSlot) => {
    const item: FoodItem = {
      id: `plan-${food.name}-${Date.now()}`,
      name: food.name,
      servingSize: food.servingGrams,
      servingDescription: food.servingDesc,
      nutrients: {
        calories: food.calories,
        carbs: food.carbs,
        protein: food.protein,
        fat: food.fat,
      },
      source: 'database',
    };

    addMeal(today, {
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: SLOT_TO_MEAL[slot],
      food: item,
      servings: 1,
      loggedAt: new Date().toISOString(),
    });
    showToast(`已添加 ${food.name}`);
  }, [addMeal, today]);

  if (!profile) {
    return (
      <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto text-center">
        <h1 className="text-[34px] font-bold tracking-tight mb-4">推荐</h1>
        <p style={{ color: 'var(--ios-gray)' }}>请先在「我的」页面设置个人信息</p>
      </div>
    );
  }

  const result = calculateTargetCalories(profile);
  const remaining = Math.max(0, result.targetCalories - consumed.calories);
  const remainingCarbs = Math.max(0, result.macros.carbs - consumed.carbs);
  const remainingProtein = Math.max(0, result.macros.protein - consumed.protein);
  const remainingFat = Math.max(0, result.macros.fat - consumed.fat);

  const plans = generateMealPlan(remaining, remainingCarbs, remainingProtein, remainingFat, mode, seed);
  const planTotalCal = plans.reduce((s, p) => s + p.totalCalories, 0);

  return (
    <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto space-y-4">
      <h1 className="text-[34px] font-bold tracking-tight">今日推荐</h1>

      {/* Remaining budget */}
      <div className="ios-card p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-semibold">还能吃</span>
          <span className="text-[22px] font-bold" style={{ color: 'var(--ios-green)' }}>{Math.round(remaining)} <span className="text-[13px] font-normal" style={{ color: 'var(--ios-gray)' }}>千卡</span></span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--ios-orange)' }}>{Math.round(remainingCarbs)}g</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>碳水</p>
          </div>
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--ios-blue)' }}>{Math.round(remainingProtein)}g</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>蛋白质</p>
          </div>
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--ios-purple)' }}>{Math.round(remainingFat)}g</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>脂肪</p>
          </div>
        </div>
      </div>

      {/* Mode selector */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>推荐模式</span>
        </div>
        <div className="px-4 pb-3">
          <div className="ios-segment">
            {MODES.map((m) => (
              <button key={m} onClick={() => { setMode(m); handleRefresh(); }}
                className={`ios-segment-btn ${mode === m ? 'active' : ''}`}>
                {getModeLabel(m)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Meal plans */}
      {plans.map((plan) => (
        <div key={plan.slot} className="ios-card">
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[18px]">{SLOT_ICONS[plan.slot]}</span>
              <span className="text-[15px] font-semibold">{getSlotLabel(plan.slot)}</span>
              <span className="text-[13px] font-medium" style={{ color: 'var(--ios-green)' }}>{plan.totalCalories} kcal</span>
            </div>
          </div>
          {plan.foods.length === 0 ? (
            <div className="px-4 pb-3 text-[14px]" style={{ color: 'var(--ios-gray)' }}>暂无推荐</div>
          ) : (
            <div>
              {plan.foods.map((food, i) => (
                <button key={`${food.name}-${i}`}
                  onClick={() => handleAddFood(food, plan.slot)}
                  className="ios-press w-full ios-list-item text-left flex items-center"
                  style={{ borderTop: i > 0 ? '0.5px solid var(--ios-separator)' : undefined }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] truncate">{food.name}</p>
                    <p className="text-[12px] truncate" style={{ color: 'var(--ios-gray)' }}>{food.servingDesc}</p>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <p className="text-[15px] font-semibold" style={{ color: 'var(--ios-green)' }}>{food.calories}</p>
                      <p className="text-[10px]" style={{ color: 'var(--ios-gray)' }}>千卡</p>
                    </div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" fill="var(--ios-blue)" opacity="0.12"/>
                      <path d="M12 8v8M8 12h8" stroke="var(--ios-blue)" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                </button>
              ))}
              {/* Macro summary */}
              <div className="px-4 py-2 flex gap-4 text-[11px]" style={{ color: 'var(--ios-gray)', borderTop: '0.5px solid var(--ios-separator)' }}>
                <span>碳水 {Math.round(plan.totalCarbs)}g</span>
                <span>蛋白质 {Math.round(plan.totalProtein)}g</span>
                <span>脂肪 {Math.round(plan.totalFat)}g</span>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Plan total */}
      <div className="ios-card p-4 flex items-center justify-between" style={{ background: 'rgba(0,122,255,0.05)' }}>
        <span className="text-[15px] font-semibold" style={{ color: 'var(--ios-blue)' }}>推荐方案合计</span>
        <span className="text-[20px] font-bold" style={{ color: 'var(--ios-blue)' }}>{planTotalCal} <span className="text-[13px] font-normal">千卡</span></span>
      </div>

      {/* Refresh */}
      <button onClick={handleRefresh}
        className="ios-press w-full py-3 rounded-[12px] text-[15px] font-semibold text-white"
        style={{ background: 'var(--ios-blue)' }}>
        换一套方案
      </button>

      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] px-5 py-2.5 rounded-full text-[15px] font-medium text-white shadow-lg"
          style={{ background: 'rgba(0,0,0,0.78)', animation: 'pageSlideIn 0.2s ease-out' }}>
          {toast}
        </div>
      )}
    </div>
  );
}
