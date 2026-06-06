'use client';

import { useAppStore } from '@/store';
import { calculateTargetCalories, calculateConsumedMacros } from '@/lib/calculations';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import CalorieRing, { MacroBar } from './CalorieRing';

export default function DashboardView() {
  const { profile, dailyLogs } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const meals = dailyLogs[today]?.meals || [];

  if (!profile) {
    return (
      <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto min-h-screen flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(0,122,255,0.1)' }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--ios-blue)" strokeWidth="2">
            <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="text-[22px] font-bold mb-1">先设置你的信息</h2>
        <p className="text-[15px] mb-6 leading-relaxed" style={{ color: 'var(--ios-gray)' }}>
          填写身高、体重和目标后<br/>系统会自动计算你每天该吃多少
        </p>
        <button
          onClick={() => useAppStore.getState().setActiveTab('profile')}
          className="ios-press px-8 py-3 rounded-xl text-[17px] font-semibold text-white"
          style={{ background: 'var(--ios-blue)' }}
        >
          开始设置
        </button>
      </div>
    );
  }

  const tdee = calculateTargetCalories(profile);
  const consumed = calculateConsumedMacros(meals);
  const remaining = Math.max(0, tdee.targetCalories - consumed.calories);

  return (
    <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-[34px] font-bold tracking-tight">今日摄入</h1>
        <p className="text-[15px] mt-0.5" style={{ color: 'var(--ios-gray)' }}>
          {format(new Date(), 'M月d日 EEEE', { locale: zhCN })}
        </p>
      </div>

      {/* Calorie Ring */}
      <div className="ios-card p-5">
        <CalorieRing consumed={Math.round(consumed.calories)} target={tdee.targetCalories} />
        <p className="text-[13px] text-center mt-2" style={{ color: 'var(--ios-gray)' }}>
          你今天还能吃 <span style={{ color: 'var(--ios-blue)', fontWeight: 600 }}>{remaining}</span> 千卡
        </p>
      </div>

      {/* Macros */}
      <div className="ios-card p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>三大营养素</span>
          <span className="text-[12px]" style={{ color: 'var(--ios-gray)' }}>已吃 / 目标</span>
        </div>
        <MacroBar label="碳水" current={consumed.carbs} target={tdee.macros.carbs} unit="g" color="var(--ios-orange)" />
        <MacroBar label="蛋白质" current={consumed.protein} target={tdee.macros.protein} unit="g" color="var(--ios-blue)" />
        <MacroBar label="脂肪" current={consumed.fat} target={tdee.macros.fat} unit="g" color="var(--ios-purple)" />
      </div>

      {/* Body Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="ios-card p-3 text-center">
          <p className="text-[20px] font-bold">{tdee.bmr}</p>
          <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>基础代谢</p>
        </div>
        <div className="ios-card p-3 text-center">
          <p className="text-[20px] font-bold">{tdee.tdee}</p>
          <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>日消耗</p>
        </div>
        <div className="ios-card p-3 text-center">
          <p className="text-[20px] font-bold" style={{ color: 'var(--ios-green)' }}>{tdee.targetCalories}</p>
          <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>目标摄入</p>
        </div>
      </div>

      {/* Quick explanation */}
      <div className="ios-card p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(52,199,89,0.1)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ios-green)" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="text-[13px] leading-relaxed" style={{ color: 'var(--ios-text2)' }}>
            基础代谢是你躺着不动也会消耗的热量。日消耗 = 基础代谢 × 活动系数。
            目标摄入是根据你的「{profile.goal === 'lose' ? '减脂' : profile.goal === 'gain' ? '增肌' : '维持'}」目标计算出来的每日应吃热量。
            去「饮食」页记录食物，环形图会自动更新。
          </div>
        </div>
      </div>

      {/* Today's meals */}
      {meals.length > 0 && (
        <div className="ios-card">
          <div className="px-4 pt-3 pb-2 flex justify-between items-center">
            <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>今日记录</span>
            <button onClick={() => useAppStore.getState().setActiveTab('meals')}
              className="text-[13px] font-medium" style={{ color: 'var(--ios-blue)' }}>
              查看全部
            </button>
          </div>
          {meals.slice(-3).reverse().map((meal) => (
            <div key={meal.id} className="ios-list-item">
              <div className="flex-1 min-w-0">
                <p className="text-[15px] truncate">{meal.food.name}</p>
                <p className="text-[13px]" style={{ color: 'var(--ios-gray)' }}>
                  {{ breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐' }[meal.type]}
                </p>
              </div>
              <span className="text-[15px] font-medium" style={{ color: 'var(--ios-green)' }}>
                {Math.round(meal.food.nutrients.calories * meal.servings)} kcal
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
