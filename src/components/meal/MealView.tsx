'use client';

import { useState } from 'react';
import { useAppStore } from '@/store';
import { FoodItem, MealType, MealEntry } from '@/types';
import { format } from 'date-fns';
import FoodSearch from './FoodSearch';

const MEAL_TYPES: { type: MealType; label: string; icon: string; time: string }[] = [
  { type: 'breakfast', label: '早餐', icon: '🌅', time: '6:00–10:00' },
  { type: 'lunch', label: '午餐', icon: '☀️', time: '11:00–14:00' },
  { type: 'dinner', label: '晚餐', icon: '🌙', time: '17:00–20:00' },
  { type: 'snack', label: '加餐', icon: '🍎', time: '任意' },
];

export default function MealView() {
  const { dailyLogs, addMeal, removeMeal } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayMeals = dailyLogs[today]?.meals || [];
  const [activeMealType, setActiveMealType] = useState<MealType>('breakfast');
  const [showSearch, setShowSearch] = useState(false);

  const handleFoodSelect = (food: FoodItem) => {
    const entry: MealEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: activeMealType,
      food,
      servings: 1,
      loggedAt: new Date().toISOString(),
    };
    addMeal(today, entry);
    setShowSearch(false);
  };

  const getMealCalories = (type: MealType) =>
    todayMeals.filter((m) => m.type === type).reduce((s, m) => s + m.food.nutrients.calories * m.servings, 0);

  const totalCalories = todayMeals.reduce((s, m) => s + m.food.nutrients.calories * m.servings, 0);

  return (
    <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto space-y-4">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">饮食记录</h1>
          <p className="text-[15px]" style={{ color: 'var(--ios-gray)' }}>今日 {Math.round(totalCalories)} 千卡</p>
        </div>
        <button onClick={() => setShowSearch(!showSearch)}
          className="ios-press px-4 py-2 rounded-[10px] text-[15px] font-semibold text-white"
          style={{ background: 'var(--ios-blue)' }}>
          {showSearch ? '取消' : '+ 添加'}
        </button>
      </div>

      {/* Search Section */}
      {showSearch && (
        <div className="space-y-3">
          <div className="ios-segment">
            {MEAL_TYPES.map(({ type, label }) => (
              <button key={type}
                onClick={() => setActiveMealType(type)}
                className={`ios-segment-btn ${activeMealType === type ? 'active' : ''}`}>
                {label}
              </button>
            ))}
          </div>
          <FoodSearch onSelect={handleFoodSelect} />
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-3">
        {MEAL_TYPES.map(({ type, label, icon, time }) => {
          const meals = todayMeals.filter((m) => m.type === type);
          const cal = getMealCalories(type);
          return (
            <div key={type} className="ios-card">
              {/* Header */}
              <button onClick={() => { setActiveMealType(type); setShowSearch(true); }}
                className="ios-press w-full ios-list-item">
                <span className="text-[24px]">{icon}</span>
                <div className="flex-1 text-left">
                  <p className="text-[17px] font-semibold">{label}</p>
                  <p className="text-[13px]" style={{ color: 'var(--ios-gray)' }}>{time}</p>
                </div>
                {meals.length > 0 && (
                  <span className="text-[15px] font-medium" style={{ color: 'var(--ios-green)' }}>{Math.round(cal)} kcal</span>
                )}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--ios-gray3)' }}>
                  <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {/* Items */}
              {meals.map((meal) => (
                <div key={meal.id} className="ios-list-item" style={{ paddingLeft: 52 }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] truncate">{meal.food.name}</p>
                    <div className="flex gap-2.5 text-[12px]" style={{ color: 'var(--ios-gray)' }}>
                      <span>{Math.round(meal.food.nutrients.calories * meal.servings)} kcal</span>
                      <span>碳水 {Math.round(meal.food.nutrients.carbs * meal.servings * 10) / 10}g</span>
                      <span>蛋白 {Math.round(meal.food.nutrients.protein * meal.servings * 10) / 10}g</span>
                      <span>脂肪 {Math.round(meal.food.nutrients.fat * meal.servings * 10) / 10}g</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                    style={meal.food.source === 'database'
                      ? { color: 'var(--ios-blue)', backgroundColor: 'rgba(0,122,255,0.1)' }
                      : { color: 'var(--ios-purple)', backgroundColor: 'rgba(175,82,222,0.1)' }}>
                    {meal.food.source === 'database' ? '精准' : '估算'}
                  </span>
                  <button onClick={(e) => { e.stopPropagation(); removeMeal(today, meal.id); }}
                    className="ios-press p-1" style={{ color: 'var(--ios-red)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="10" fillOpacity="0.1"/>
                      <path d="M8 8l8 8M16 8l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
