'use client';

import { useState, useRef } from 'react';
import { useAppStore } from '@/store';
import { UserProfile, ActivityLevel } from '@/types';
import { calculateTargetCalories } from '@/lib/calculations';
import { exportAllData, downloadJson, parseBackup, readFileAsText } from '@/lib/storage';
import Picker from '@/components/ui/Picker';

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: '久坐', desc: '几乎不运动' },
  { value: 'light', label: '轻度', desc: '每周1-3天' },
  { value: 'moderate', label: '中度', desc: '每周3-5天' },
  { value: 'active', label: '高度', desc: '每周6-7天' },
  { value: 'very_active', label: '极高', desc: '体力劳动+训练' },
];

// Generate picker value ranges
const ages = Array.from({ length: 63 }, (_, i) => i + 16);     // 16-78
const heights = Array.from({ length: 76 }, (_, i) => i + 140); // 140-215
const weights = Array.from({ length: 161 }, (_, i) => (i + 35) as number);  // 35-195, step 1
const targetWeights = Array.from({ length: 121 }, (_, i) => (i + 35) as number); // 35-155

export default function ProfileView() {
  const { profile, setProfile, dailyLogs, weightHistory, importData, apiKey } = useAppStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState<UserProfile>(profile || {
    gender: 'male', age: 25, height: 170, currentWeight: 70, targetWeight: 65,
    activityLevel: 'moderate', goal: 'lose', weeklyGoal: -0.5,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleSave = () => { setProfile(form); showToast('已保存'); };

  const handleExport = () => {
    const json = exportAllData({ profile, dailyLogs, weightHistory });
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(json, `kcal-backup-${date}.json`);
    showToast('备份已下载');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await readFileAsText(file);
    const data = parseBackup(text);
    if (data) {
      importData(data);
      showToast('数据已恢复');
      if (data.profile) setForm(data.profile);
    } else {
      showToast('文件格式不正确');
    }
    e.target.value = '';
  };

  const result = calculateTargetCalories(form);

  return (
    <div className="page-enter px-4 pt-14 pb-24 max-w-lg mx-auto space-y-4">
      <h1 className="text-[34px] font-bold tracking-tight">我的</h1>

      {/* Gender */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>性别</span>
        </div>
        <div className="px-4 pb-3">
          <div className="ios-segment">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} onClick={() => setForm({ ...form, gender: g })}
                className={`ios-segment-btn ${form.gender === g ? 'active' : ''}`}>
                {g === 'male' ? '♂ 男' : '♀ 女'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Body Data - Wheel Pickers */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>身体数据</span>
        </div>
        <div className="px-2 py-2 flex">
          <Picker
            label="年龄"
            values={ages}
            value={form.age}
            unit="岁"
            onChange={(v) => setForm({ ...form, age: v })}
          />
          <Picker
            label="身高"
            values={heights}
            value={form.height}
            unit="cm"
            onChange={(v) => setForm({ ...form, height: v })}
          />
        </div>
        <div className="px-2 py-2 flex" style={{ borderTop: '0.5px solid var(--ios-separator)' }}>
          <Picker
            label="体重"
            values={weights}
            value={form.currentWeight}
            unit="kg"
            onChange={(v) => setForm({ ...form, currentWeight: v })}
          />
          <Picker
            label="目标体重"
            values={targetWeights}
            value={form.targetWeight}
            unit="kg"
            onChange={(v) => setForm({ ...form, targetWeight: v })}
          />
        </div>
      </div>

      {/* Activity */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-1">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>活动强度</span>
        </div>
        {ACTIVITY_OPTIONS.map((opt) => (
          <button key={opt.value} onClick={() => setForm({ ...form, activityLevel: opt.value })}
            className="ios-press w-full ios-list-item"
            style={form.activityLevel === opt.value ? { background: 'rgba(0,122,255,0.06)' } : {}}>
            <div className="flex-1 text-left">
              <p className="text-[15px]" style={form.activityLevel === opt.value ? { color: 'var(--ios-blue)', fontWeight: 600 } : {}}>
                {opt.label}
              </p>
              <p className="text-[13px]" style={{ color: 'var(--ios-gray)' }}>{opt.desc}</p>
            </div>
            {form.activityLevel === opt.value && (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="var(--ios-blue)"/>
                <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        ))}
      </div>

      {/* Goal */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>目标</span>
        </div>
        <div className="px-4 pb-2">
          <div className="ios-segment">
            {([
              { v: 'lose' as const, l: '减脂' },
              { v: 'maintain' as const, l: '维持' },
              { v: 'gain' as const, l: '增肌' },
            ]).map((g) => (
              <button key={g.v} onClick={() => setForm({
                ...form, goal: g.v,
                weeklyGoal: g.v === 'lose' ? -0.5 : g.v === 'gain' ? 0.3 : 0,
              })} className={`ios-segment-btn ${form.goal === g.v ? 'active' : ''}`}>
                {g.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Result Preview */}
      <div className="ios-card p-4" style={{ background: 'rgba(0,122,255,0.05)' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--ios-blue)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-[15px] font-semibold" style={{ color: 'var(--ios-blue)' }}>你的方案</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[22px] font-bold">{result.bmr}</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>基础代谢</p>
          </div>
          <div>
            <p className="text-[22px] font-bold">{result.tdee}</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>每日消耗</p>
          </div>
          <div>
            <p className="text-[22px] font-bold" style={{ color: 'var(--ios-blue)' }}>{result.targetCalories}</p>
            <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>目标热量</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center mt-2 pt-2" style={{ borderTop: '0.5px solid var(--ios-separator)' }}>
          <div><p className="text-[15px] font-semibold" style={{ color: 'var(--ios-orange)' }}>{result.macros.carbs}g</p><p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>碳水</p></div>
          <div><p className="text-[15px] font-semibold" style={{ color: 'var(--ios-blue)' }}>{result.macros.protein}g</p><p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>蛋白质</p></div>
          <div><p className="text-[15px] font-semibold" style={{ color: 'var(--ios-purple)' }}>{result.macros.fat}g</p><p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>脂肪</p></div>
        </div>
      </div>

      {/* Save */}
      <button onClick={handleSave}
        className="ios-press w-full py-3.5 rounded-[12px] text-[17px] font-semibold text-white"
        style={{ background: 'var(--ios-blue)' }}>
        保存设置
      </button>

      {/* AI Search Config */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-2">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>AI 精准搜索</span>
        </div>
        <div className="px-4 pb-3">
          <p className="text-[13px] mb-2 leading-relaxed" style={{ color: 'var(--ios-gray)' }}>
            配置智谱 GLM API Key 后，搜索任何食物都会由 AI 返回精准热量和营养数据。
            <a href="https://open.bigmodel.cn/usercenter/apikey" target="_blank" rel="noopener noreferrer"
              className="font-medium" style={{ color: 'var(--ios-blue)' }}> 去获取 Key →</a>
          </p>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => useAppStore.getState().setApiKey(e.target.value)}
            placeholder="粘贴你的 API Key"
            className="ios-input text-[15px]"
            style={{ background: 'rgba(118,118,128,0.12)' }}
          />
          {apiKey && (
            <div className="flex items-center gap-1.5 mt-2">
              <div className="w-2 h-2 rounded-full" style={{ background: 'var(--ios-green)' }} />
              <span className="text-[13px]" style={{ color: 'var(--ios-green)' }}>已配置，搜索将使用 AI</span>
            </div>
          )}
        </div>
      </div>

      {/* Data Management */}
      <div className="ios-card">
        <div className="px-4 pt-3 pb-1">
          <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ios-gray)' }}>数据管理</span>
        </div>
        <button onClick={handleExport} className="ios-press w-full ios-list-item">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ios-blue)" strokeWidth="1.8">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="flex-1 text-left text-[15px]">导出备份数据</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="var(--ios-gray3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <button onClick={() => fileRef.current?.click()} className="ios-press w-full ios-list-item">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ios-green)" strokeWidth="1.8">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="flex-1 text-left text-[15px]">导入恢复数据</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="var(--ios-gray3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
      </div>

      {/* Privacy note */}
      <p className="text-[12px] text-center px-6" style={{ color: 'var(--ios-gray)' }}>
        所有数据仅保存在你的设备本地，不会上传到任何服务器。不同设备之间的数据完全独立，互不可见。
      </p>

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
