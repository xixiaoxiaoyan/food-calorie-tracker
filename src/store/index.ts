import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProfile, MealEntry, WeightRecord, DailyLog } from '@/types';
import { idbStorage } from '@/lib/storage';

interface AppState {
  _hydrated: boolean;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  dailyLogs: Record<string, DailyLog>;
  addMeal: (date: string, meal: MealEntry) => void;
  removeMeal: (date: string, mealId: string) => void;
  weightHistory: WeightRecord[];
  addWeight: (record: WeightRecord) => void;
  activeTab: 'dashboard' | 'meals' | 'plan' | 'weight' | 'profile';
  setActiveTab: (tab: AppState['activeTab']) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  importData: (data: { profile: any; dailyLogs: any; weightHistory: any }) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      _hydrated: false,
      profile: null,
      setProfile: (profile) => set({ profile }),

      dailyLogs: {},
      addMeal: (date, meal) =>
        set((state) => {
          const log = state.dailyLogs[date] || { date, meals: [], weight: undefined };
          return {
            dailyLogs: {
              ...state.dailyLogs,
              [date]: { ...log, meals: [...log.meals, meal] },
            },
          };
        }),
      removeMeal: (date, mealId) =>
        set((state) => {
          const log = state.dailyLogs[date];
          if (!log) return state;
          const updatedMeals = log.meals.filter((m) => m.id !== mealId);
          const newLogs = { ...state.dailyLogs };
          if (updatedMeals.length === 0) {
            delete newLogs[date];
          } else {
            newLogs[date] = { ...log, meals: updatedMeals };
          }
          return { dailyLogs: newLogs };
        }),

      weightHistory: [],
      addWeight: (record) =>
        set((state) => {
          const existing = state.weightHistory.findIndex((w) => w.date === record.date);
          const newHistory = [...state.weightHistory];
          if (existing >= 0) {
            newHistory[existing] = record;
          } else {
            newHistory.push(record);
          }
          newHistory.sort((a, b) => a.date.localeCompare(b.date));
          return { weightHistory: newHistory };
        }),

      activeTab: 'dashboard',
      setActiveTab: (tab) => set({ activeTab: tab }),
      apiKey: '',
      setApiKey: (apiKey) => set({ apiKey }),

      importData: (data) =>
        set({
          profile: data.profile,
          dailyLogs: data.dailyLogs || {},
          weightHistory: data.weightHistory || [],
        }),
    }),
    {
      name: 'kcal-storage',
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (_state) => {
        useAppStore.setState({ _hydrated: true });
      },
      partialize: (state) => ({
        profile: state.profile,
        dailyLogs: state.dailyLogs,
        weightHistory: state.weightHistory,
        apiKey: state.apiKey,
      }),
    }
  )
);
