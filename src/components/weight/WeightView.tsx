'use client';

import { useState } from 'react';
import { useAppStore } from '@/store';
import { calculateBMI, getBMICategory } from '@/lib/calculations';
import { format } from 'date-fns';
import WeightChart from './WeightChart';

export default function WeightView() {
  const { profile, weightHistory, addWeight } = useAppStore();
  const [inputWeight, setInputWeight] = useState('');
  const [inputDate, setInputDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const handleAddWeight = () => {
    const w = parseFloat(inputWeight);
    if (!w || w < 20 || w > 300) return;
    const bmi = profile ? calculateBMI(w, profile.height) : undefined;
    const bmiInfo = bmi ? getBMICategory(bmi) : undefined;
    addWeight({ date: inputDate, weight: w, bmi, bmiCategory: bmiInfo?.category });
    setInputWeight('');
  };

  const latestWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1] : null;
  const currentBMI = latestWeight?.bmi || (profile ? calculateBMI(profile.currentWeight, profile.height) : null);
  const bmiInfo = currentBMI ? getBMICategory(currentBMI) : null;
  const prevWeight = weightHistory.length >= 2 ? weightHistory[weightHistory.length - 2].weight : null;
  const weightChange = latestWeight && prevWeight ? (latestWeight.weight - prevWeight).toFixed(1) : null;

  return (
    <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto space-y-4">
      <h1 className="text-[34px] font-bold tracking-tight">体重管理</h1>

      {/* BMI Card */}
      {currentBMI && bmiInfo && (
        <div className="ios-card p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>BMI 指数</span>
            <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full" style={{ color: bmiInfo.color, backgroundColor: `${bmiInfo.color}15` }}>
              {bmiInfo.label}
            </span>
          </div>
          <p className="text-[42px] font-bold tracking-tight" style={{ color: bmiInfo.color }}>{currentBMI.toFixed(1)}</p>
          {/* BMI Scale */}
          <div className="mt-3">
            <div className="relative">
              <div className="flex justify-between text-[11px] mb-1.5" style={{ color: 'var(--ios-gray)' }}>
                <span>偏瘦</span><span>标准</span><span>偏高</span><span>肥胖</span>
              </div>
              <div className="h-[6px] rounded-full overflow-hidden flex">
                <div className="flex-1" style={{ background: 'var(--ios-blue)' }} />
                <div className="flex-[1.4]" style={{ background: 'var(--ios-green)' }} />
                <div className="flex-1" style={{ background: 'var(--ios-orange)' }} />
                <div className="flex-1" style={{ background: 'var(--ios-red)' }} />
              </div>
              <div
                className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md transition-all duration-500"
                style={{
                  left: `${(() => {
                    // Piecewise: flex total = 1 + 1.4 + 1 + 1 = 4.4
                    // Breakpoints: <18.5 → 0..22.7%, 18.5-24 → 22.7..54.5%, 24-28 → 54.5..77.3%, 28-35 → 77.3..100%
                    const bmi = currentBMI;
                    if (bmi < 18.5) return Math.max(2, (bmi / 18.5) * 22.7);
                    if (bmi < 24) return 22.7 + ((bmi - 18.5) / (24 - 18.5)) * (54.5 - 22.7);
                    if (bmi < 28) return 54.5 + ((bmi - 24) / (28 - 24)) * (77.3 - 54.5);
                    return Math.min(97, 77.3 + ((bmi - 28) / (35 - 28)) * (100 - 77.3));
                  })()}%`,
                  backgroundColor: bmiInfo.color,
                  bottom: '-4px',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Weight + Change */}
      <div className="grid grid-cols-2 gap-3">
        <div className="ios-card p-4 text-center">
          <p className="text-[28px] font-bold">{latestWeight?.weight || profile?.currentWeight || '--'}</p>
          <p className="text-[13px]" style={{ color: 'var(--ios-gray)' }}>当前体重 kg</p>
        </div>
        <div className="ios-card p-4 text-center">
          <p className="text-[28px] font-bold" style={{ color: weightChange && parseFloat(weightChange) <= 0 ? 'var(--ios-green)' : weightChange ? 'var(--ios-red)' : 'var(--ios-text)' }}>
            {weightChange ? `${parseFloat(weightChange) <= 0 ? '' : '+'}${weightChange}` : '--'}
          </p>
          <p className="text-[13px]" style={{ color: 'var(--ios-gray)' }}>较上次 kg</p>
        </div>
      </div>

      {/* Chart Card */}
      <div className="ios-card p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>趋势</span>
          {profile && <span className="text-[13px]" style={{ color: 'var(--ios-orange)' }}>目标 {profile.targetWeight}kg</span>}
        </div>
        <WeightChart records={weightHistory} targetWeight={profile?.targetWeight} />
      </div>

      {/* Add Weight */}
      <div className="ios-card p-4">
        <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>记录体重</span>
        <div className="flex gap-2.5 mt-3">
          <input type="date" value={inputDate} onChange={(e) => setInputDate(e.target.value)} className="ios-input flex-1 text-[15px]" />
          <div className="relative">
            <input
              type="number" step="0.1" placeholder="体重" value={inputWeight}
              onChange={(e) => setInputWeight(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddWeight()}
              className="ios-input w-24 text-[15px] pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px]" style={{ color: 'var(--ios-gray)' }}>kg</span>
          </div>
          <button
            onClick={handleAddWeight} disabled={!inputWeight}
            className="ios-press px-5 rounded-[10px] text-[15px] font-semibold text-white disabled:opacity-30"
            style={{ background: 'var(--ios-blue)' }}
          >
            记录
          </button>
        </div>
      </div>

      {/* History */}
      {weightHistory.length > 0 && (
        <div className="ios-card">
          <div className="px-4 pt-3 pb-1">
            <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>历史记录</span>
          </div>
          {weightHistory.slice(-7).reverse().map((record) => {
            const bmiCat = record.bmi ? getBMICategory(record.bmi) : null;
            return (
              <div key={record.date} className="ios-list-item">
                <div className="flex-1">
                  <p className="text-[15px]">{record.date}</p>
                </div>
                {bmiCat && (
                  <span className="text-[12px] font-medium px-2 py-0.5 rounded-full" style={{ color: bmiCat.color, backgroundColor: `${bmiCat.color}12` }}>
                    {bmiCat.label}
                  </span>
                )}
                <span className="text-[15px] font-semibold">{record.weight} kg</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
