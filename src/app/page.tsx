'use client';

import { useAppStore } from '@/store';
import TabBar from '@/components/layout/TabBar';
import DashboardView from '@/components/dashboard/DashboardView';
import MealView from '@/components/meal/MealView';
import WeightView from '@/components/weight/WeightView';
import ProfileView from '@/components/layout/ProfileView';
import PlanView from '@/components/plan/PlanView';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--ios-bg)' }}>
      <div className="text-center">
        <div className="w-8 h-8 border-[3px] border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-[15px]" style={{ color: 'var(--ios-gray)' }}>加载中...</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { activeTab, _hydrated } = useAppStore();

  if (!_hydrated) return <LoadingScreen />;

  return (
    <div className="min-h-screen" style={{ background: 'var(--ios-bg)' }}>
      <main className="pb-20">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'meals' && <MealView />}
        {activeTab === 'plan' && <PlanView />}
        {activeTab === 'weight' && <WeightView />}
        {activeTab === 'profile' && <ProfileView />}
      </main>
      <TabBar />
    </div>
  );
}
